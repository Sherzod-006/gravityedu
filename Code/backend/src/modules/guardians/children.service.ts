import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { ageOn, today } from '../../common/calendar.js';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  type GateDay,
  PresenceService,
  type Whereabouts,
} from '../attendance/presence.service.js';
import type { NewAccountDto } from '../auth/auth.dto.js';
import { AuthService } from '../auth/auth.service.js';
import { MembershipsService } from '../people/memberships.service.js';
import { PeopleService, type PersonDetails } from '../people/people.service.js';
import { PhotosService } from '../people/photos.service.js';
import {
  childPhotoUrl,
  GuardianLinksService,
} from './guardian-links.service.js';
import type { CreateChildDto, Relationship } from './guardians.dto.js';

/** Shu yoshga to‘lgan kundan ota-ona ma’lumotni o‘zgartira olmaydi. */
export const EDIT_UNTIL_AGE = 16;
const GATE_DAYS = 30;
// Bitta hisobdan cheksiz odam yaratilmasin.
const MAX_WITHOUT_ACCOUNT = 10;

export interface ChildProfile extends PersonDetails {
  id: string;
  relationship: Relationship;
  publicId: string;
  fullName: string;
  photoUrl: string | null;
  hasAccount: boolean;
  /** Farzand 16 ga to‘lmagan. Har so‘rovda bugungi kunga qarab hisoblanadi. */
  editable: boolean;
  schools: string[];
  presence: Whereabouts | null;
  days: GateDay[];
}

const CHILD = {
  student: {
    include: {
      photo: { select: { updatedAt: true } },
      account: { select: { id: true } },
    },
  },
} satisfies Prisma.GuardianLinkInclude;
type Link = Prisma.GuardianLinkGetPayload<{ include: typeof CHILD }>;

const isEditable = ({ student: { birthDate } }: Link) =>
  birthDate !== null && ageOn(birthDate) < EDIT_UNTIL_AGE;
const toDay = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null;

function assertYoung(birthDate: string | null): void {
  if (birthDate && ageOn(new Date(birthDate)) < EDIT_UNTIL_AGE) return;
  const message = 'Farzand 16 yoshga to‘lmagan bo‘lishi kerak.';
  throw new AppException(HttpStatus.BAD_REQUEST, 'CHILD_TOO_OLD', message, {
    birthDate: [message],
  });
}

/** Ota-ona ochadigan farzand sahifasi. `id` — faol bog‘lanish, boshqasi 404. */
@Injectable()
export class ChildrenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly links: GuardianLinksService,
    private readonly people: PeopleService,
    private readonly photos: PhotosService,
    private readonly memberships: MembershipsService,
    private readonly presence: PresenceService,
    private readonly auth: AuthService,
  ) {}

  /** Telefoni yo‘q farzandga profil: kirish huquqisiz shaxs, darhol ota-onasiga bog‘langan. */
  async create(
    guardianId: string,
    { fullName, birthDate, relationship }: CreateChildDto,
  ): Promise<{ id: string; studentId: string; created: boolean }> {
    assertYoung(birthDate);
    await this.links.assertNotStudent(guardianId);
    return this.prisma.$transaction(async (tx) => {
      // Tugma ikki marta bosilsa ikkinchi bola ochilmasin.
      await tx.$queryRaw`SELECT 1 FROM "Person" WHERE "id" = ${guardianId}::uuid FOR UPDATE`;
      const managed = await tx.guardianLink.findMany({
        where: { guardianId, status: 'ACTIVE', student: { account: null } },
        include: { student: true },
      });
      const same = managed.find(
        ({ student }) =>
          student.fullName === fullName &&
          toDay(student.birthDate) === birthDate,
      );
      if (same) {
        return { id: same.id, studentId: same.studentId, created: false };
      }
      if (managed.length >= MAX_WITHOUT_ACCOUNT) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'TOO_MANY_CHILDREN',
          'Hisobi yo‘q farzandlar juda ko‘p. Maktabga murojaat qiling.',
        );
      }
      const { id: studentId } = await this.people.create(
        tx,
        fullName,
        birthDate,
      );
      const { id } = await tx.guardianLink.create({
        data: {
          guardianId,
          studentId,
          relationship,
          status: 'ACTIVE',
          addedByStudent: false,
          startsOn: today(),
        },
      });
      return { id, studentId, created: true };
    });
  }

  async read(guardianId: string, id: string): Promise<ChildProfile> {
    const link = await this.find(guardianId, id);
    const { student } = link;
    const [schools, presence, days] = await Promise.all([
      this.memberships.listSchools(student.id),
      this.presence.whereabouts(student.id),
      this.presence.recentDays(student.id, GATE_DAYS),
    ]);
    return {
      id,
      relationship: link.relationship,
      publicId: student.publicId,
      fullName: student.fullName,
      photoUrl: childPhotoUrl(id, student.photo),
      hasAccount: student.account !== null,
      editable: isEditable(link),
      birthDate: toDay(student.birthDate),
      phone: student.phone,
      region: student.region,
      district: student.district,
      address: student.address,
      schools: schools
        .filter(({ roles }) => roles.includes('STUDENT'))
        .map(({ school }) => school.name),
      presence,
      days,
    };
  }

  /** O‘zgargani bo‘lsa farzandning `id` sini qaytaradi. */
  async rename(
    guardianId: string,
    id: string,
    fullName: string,
  ): Promise<string | null> {
    const { student } = await this.findEditable(guardianId, id);
    if (student.fullName === fullName) return null;
    await this.people.rename(student.id, fullName);
    return student.id;
  }

  async saveDetails(
    guardianId: string,
    id: string,
    details: PersonDetails,
  ): Promise<{ studentId: string; changed: string[] }> {
    const { student } = await this.findEditable(guardianId, id);
    const before = { ...student, birthDate: toDay(student.birthDate) };
    if (details.birthDate !== before.birthDate) {
      // Sana tahrirlash huquqini belgilaydi: hisobi bor farzandnikini ota-ona surib qo‘ymasin.
      if (student.account) {
        const message = 'Tug‘ilgan sanani farzandingizning o‘zi o‘zgartiradi.';
        throw new AppException(
          HttpStatus.FORBIDDEN,
          'BIRTH_DATE_LOCKED',
          message,
          { birthDate: [message] },
        );
      }
      assertYoung(details.birthDate);
    }
    await this.people.updateDetails(student.id, details);
    const changed = (Object.keys(details) as (keyof PersonDetails)[]).filter(
      (field) => details[field] !== before[field],
    );
    return { studentId: student.id, changed };
  }

  async savePhoto(guardianId: string, id: string, photo: string) {
    const { student } = await this.findEditable(guardianId, id);
    await this.photos.save(student.id, photo);
    return student.id;
  }

  async removePhoto(guardianId: string, id: string): Promise<string | null> {
    const { student } = await this.findEditable(guardianId, id);
    await this.photos.remove(student.id);
    return student.photo && student.id;
  }

  async readPhoto(guardianId: string, id: string): Promise<Buffer> {
    const { studentId } = await this.find(guardianId, id);
    return this.photos.read(studentId);
  }

  /** Farzandga o‘z hisobini ochadi. Shundan keyin uning o‘rniga ish ko‘rib bo‘lmaydi. */
  async handOver(guardianId: string, id: string, dto: NewAccountDto) {
    const { studentId } = await this.find(guardianId, id);
    await this.auth.openAccount(studentId, dto);
    return studentId;
  }

  /** Hisobi yo‘q farzand o‘rniga ish ko‘rish: uning `Person` identifikatori. */
  async actFor(guardianId: string, id: string): Promise<string> {
    const { student } = await this.find(guardianId, id);
    if (student.account) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'CHILD_HAS_ACCOUNT',
        'Farzandingizning o‘z hisobi bor.',
      );
    }
    return student.id;
  }

  private async find(guardianId: string, id: string): Promise<Link> {
    const link = await this.prisma.guardianLink.findFirst({
      where: { id, guardianId, status: 'ACTIVE' },
      include: CHILD,
    });
    if (!link) throw new NotFoundException();
    return link;
  }

  private async findEditable(guardianId: string, id: string): Promise<Link> {
    const link = await this.find(guardianId, id);
    if (!isEditable(link)) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'CHILD_NOT_EDITABLE',
        'Ma’lumotni faqat 16 yoshga to‘lmagan farzand uchun o‘zgartirasiz.',
      );
    }
    return link;
  }
}
