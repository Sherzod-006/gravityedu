import { createHash, randomBytes } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PeopleService } from '../people/people.service.js';
import { photoUrl } from '../people/photos.service.js';
import type {
  ChangeEmailDto,
  ChangePasswordDto,
  DeviceSessionDto,
  LoginDto,
  NewAccountDto,
  RegisterDto,
  UserDto,
} from './auth.dto.js';
import { hashPassword, verifyPassword } from './password.js';

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface OpenedSession {
  token: string;
  user: UserDto;
}

const WITH_PERSON = {
  person: { include: { photo: { select: { updatedAt: true } } } },
} satisfies Prisma.AccountInclude;

type AccountWithPerson = Prisma.AccountGetPayload<{
  include: typeof WITH_PERSON;
}>;

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

const toUser = ({ email, person }: AccountWithPerson): UserDto => ({
  personId: person.id,
  publicId: person.publicId,
  fullName: person.fullName,
  email,
  photoUrl: photoUrl(person.photo),
  birthDate: person.birthDate?.toISOString().slice(0, 10) ?? null,
  phone: person.phone,
  region: person.region,
  district: person.district,
  address: person.address,
});

/** Email yagonaligi buzilsa tushunarli xato, boshqa holda asl xato. */
function emailTaken(error: unknown): unknown {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== 'P2002'
  ) {
    return error;
  }
  const message = 'Bu email bilan hisob ochilgan.';
  return new AppException(HttpStatus.CONFLICT, 'EMAIL_TAKEN', message, {
    email: [message],
  });
}

@Injectable()
export class AuthService {
  // Hisob topilmaganda ham parol tekshiriladi: javob vaqti email borligini oshkor qilmaydi.
  private readonly dummyHash = hashPassword(randomBytes(16).toString('hex'));

  constructor(
    private readonly prisma: PrismaService,
    private readonly people: PeopleService,
  ) {}

  async register(dto: RegisterDto): Promise<OpenedSession> {
    const passwordHash = await hashPassword(dto.password);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const person = await this.people.create(tx, dto.fullName);
        const account = await tx.account.create({
          data: { personId: person.id, email: dto.email, passwordHash },
          include: WITH_PERSON,
        });
        return this.openSession(tx, account);
      });
    } catch (error) {
      throw emailTaken(error);
    }
  }

  /** Bor shaxsga kirish huquqini ochadi: farzand hisobi topshirilganda. */
  async openAccount(personId: string, dto: NewAccountDto): Promise<void> {
    const passwordHash = await hashPassword(dto.password);
    try {
      await this.prisma.account.create({
        data: { personId, email: dto.email, passwordHash },
      });
    } catch (error) {
      if (await this.prisma.account.findUnique({ where: { personId } })) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'CHILD_HAS_ACCOUNT',
          'Farzandingizning o‘z hisobi bor.',
        );
      }
      throw emailTaken(error);
    }
  }

  async login(dto: LoginDto): Promise<OpenedSession> {
    const account = await this.prisma.account.findUnique({
      where: { email: dto.email },
      include: WITH_PERSON,
    });
    const valid = await verifyPassword(
      dto.password,
      account?.passwordHash ?? (await this.dummyHash),
    );
    if (!account || !valid) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        'INVALID_CREDENTIALS',
        'Email yoki parol noto‘g‘ri.',
      );
    }
    await this.prisma.session.deleteMany({
      where: { accountId: account.id, expiresAt: { lte: new Date() } },
    });
    return this.openSession(this.prisma, account);
  }

  /** Parol almashgach boshqa qurilmalardagi sessiyalar yopiladi, joriysi qoladi. */
  async changePassword(
    personId: string,
    token: string | undefined,
    dto: ChangePasswordDto,
  ): Promise<void> {
    const account = await this.confirmPassword(personId, dto.currentPassword);
    const passwordHash = await hashPassword(dto.newPassword);
    await this.prisma.$transaction([
      this.prisma.account.update({
        where: { id: account.id },
        data: { passwordHash },
      }),
      this.prisma.session.deleteMany({
        where: {
          accountId: account.id,
          tokenHash: { not: hashToken(token ?? '') },
        },
      }),
    ]);
  }

  async changeEmail(personId: string, dto: ChangeEmailDto): Promise<UserDto> {
    const { id } = await this.confirmPassword(personId, dto.currentPassword);
    try {
      const account = await this.prisma.account.update({
        where: { id },
        data: { email: dto.email },
        include: WITH_PERSON,
      });
      return toUser(account);
    } catch (error) {
      throw emailTaken(error);
    }
  }

  /** Amaldagi sessiyalar, eng yangisi birinchi. */
  async listSessions(
    personId: string,
    token: string | undefined,
  ): Promise<DeviceSessionDto[]> {
    const sessions = await this.prisma.session.findMany({
      where: { account: { personId }, expiresAt: { gt: new Date() } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    const current = hashToken(token ?? '');
    return sessions.map(({ id, createdAt, tokenHash }) => ({
      id,
      createdAt,
      current: tokenHash === current,
    }));
  }

  /** Biror sessiya yopilganini qaytaradi. Faqat o‘z sessiyasini yopadi. `id` berilmasa joriysidan boshqa hammasini. */
  async closeSessions(
    personId: string,
    token: string | undefined,
    id?: string,
  ): Promise<boolean> {
    const { count } = await this.prisma.session.deleteMany({
      where: {
        id,
        account: { personId },
        tokenHash: { not: hashToken(token ?? '') },
      },
    });
    return count > 0;
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    await this.prisma.session.deleteMany({
      where: { tokenHash: hashToken(token) },
    });
  }

  async findUser(token: string | undefined): Promise<UserDto | null> {
    if (!token) return null;
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
      include: { account: { include: WITH_PERSON } },
    });
    return session && toUser(session.account);
  }

  private async confirmPassword(
    personId: string,
    password: string,
  ): Promise<AccountWithPerson> {
    const account = await this.prisma.account.findUniqueOrThrow({
      where: { personId },
      include: WITH_PERSON,
    });
    if (!(await verifyPassword(password, account.passwordHash))) {
      const message = 'Hozirgi parol noto‘g‘ri.';
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        'WRONG_PASSWORD',
        message,
        {
          currentPassword: [message],
        },
      );
    }
    return account;
  }

  private async openSession(
    db: Prisma.TransactionClient,
    account: AccountWithPerson,
  ): Promise<OpenedSession> {
    const token = randomBytes(32).toString('base64url');
    await db.session.create({
      data: {
        accountId: account.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    });
    return { token, user: toUser(account) };
  }
}
