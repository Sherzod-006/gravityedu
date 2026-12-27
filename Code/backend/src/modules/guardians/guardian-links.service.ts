import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import type {
  GuardianLinkStatus,
  Prisma,
} from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { AppException } from '../../common/errors/app.exception.js';
import {
  type Page,
  pageArgs,
  toPage,
} from '../../common/pagination/pagination.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  type Passage,
  PresenceService,
  type Whereabouts,
} from '../attendance/presence.service.js';
import {
  effective,
  MembershipsService,
} from '../people/memberships.service.js';
import type { Access } from '../people/permissions.js';
import { outranks } from '../people/roles.js';
import {
  type Actor,
  SchoolRolesService,
} from '../people/school-roles.service.js';
import type {
  LinkDto,
  Relationship,
  SchoolLinksQueryDto,
} from './guardians.dto.js';

// Bitta odam ko‘p o‘quvchiga ketma-ket so‘rov yubormasin.
const MAX_PENDING = 10;

export interface ChildLink {
  id: string;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED';
  relationship: Relationship;
  createdAt: string;
  /** Ota-onaning o‘zi kiritgan ID. */
  publicId: string;
  /** Farzand qabul qilmaguncha `null`: ismi ham oshkor bo‘lmaydi. */
  child: {
    fullName: string;
    photoUrl: string | null;
    /** `false` — telefoni yo‘q, uning o‘rniga ota-ona foydalanadi. */
    hasAccount: boolean;
    /** Hisobi yo‘q farzandga kelgan so‘rovlar: ularga ota-ona javob beradi. */
    pendingGuardians: number;
    schools: string[];
    presence: Whereabouts | null;
    passages: Omit<Passage, 'person'>[];
  } | null;
}

export interface GuardianDto {
  id: string;
  status: 'PENDING' | 'ACTIVE';
  relationship: Relationship;
  createdAt: string;
  publicId: string;
  fullName: string;
}

interface PersonName {
  publicId: string;
  fullName: string;
}

export interface SchoolLink {
  id: string;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED';
  relationship: Relationship;
  createdAt: string;
  addedByStudent: boolean;
  student: PersonName;
  guardian: PersonName;
  rejectionReason: string | null;
  /** Sabab bor, lekin ko‘rayotgan odamga ochiq emas. */
  reasonHidden: boolean;
}

const personName = { select: { publicId: true, fullName: true } } as const;
const CHILD_SELECT = {
  ...personName.select,
  photo: { select: { updatedAt: true } },
  account: { select: { id: true } },
  guardians: { where: { status: 'PENDING' }, select: { id: true } },
} satisfies Prisma.PersonSelect;
type ChildRow = Prisma.PersonGetPayload<{ select: typeof CHILD_SELECT }>;

/** Ota-ona ko‘radigan manzil: bog‘lanish har so‘rovda tekshiriladi. */
export const childPhotoUrl = (
  linkId: string,
  photo: { updatedAt: Date } | null,
): string | null =>
  photo && `/me/children/${linkId}/photo?v=${photo.updatedAt.getTime()}`;

const activeStudent = (schoolId?: string) =>
  ({
    memberships: { some: { schoolId, roleCode: 'STUDENT', ...effective() } },
  }) satisfies Prisma.PersonWhereInput;

const invalidId = (status: HttpStatus, code: string, message: string) =>
  new AppException(status, code, message, { publicId: [message] });

/** "Aziza Karimova" → "Aziza K.": tanishga yetadi, begonaga to‘liq ism berilmaydi. */
export const shortName = (fullName: string): string => {
  const [first, second] = fullName.trim().split(/\s+/);
  return second ? `${first} ${second.charAt(0)}.` : first;
};

@Injectable()
export class GuardianLinksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly memberships: MembershipsService,
    private readonly schoolRoles: SchoolRolesService,
    private readonly presence: PresenceService,
  ) {}

  /** Ota-onaning farzandlari va javob kutayotgan yoki rad etilgan so‘rovlari. */
  async listChildren(guardianId: string): Promise<ChildLink[]> {
    const links = await this.prisma.guardianLink.findMany({
      where: { guardianId, status: { not: 'ENDED' } },
      include: { student: { select: CHILD_SELECT } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    const active = new Set(
      links.filter((l) => l.status === 'ACTIVE').map((l) => l.studentId),
    );
    return Promise.all(
      links
        // Farzand keyinroq o‘zi qo‘shgan bo‘lsa, eski rad javobi ko‘rinmaydi.
        .filter((l) => l.status !== 'REJECTED' || !active.has(l.studentId))
        .map(async (link) => ({
          id: link.id,
          status: link.status as ChildLink['status'],
          relationship: link.relationship,
          createdAt: link.createdAt.toISOString(),
          publicId: link.student.publicId,
          child:
            link.status === 'ACTIVE'
              ? await this.describeChild(link.id, link.studentId, link.student)
              : null,
        })),
    );
  }

  private async describeChild(
    linkId: string,
    studentId: string,
    { fullName, photo, account, guardians }: ChildRow,
  ) {
    const [schools, presence, passages] = await Promise.all([
      this.memberships.listSchools(studentId),
      this.presence.whereabouts(studentId),
      this.presence.passagesToday(studentId),
    ]);
    return {
      fullName,
      photoUrl: childPhotoUrl(linkId, photo),
      hasAccount: account !== null,
      pendingGuardians: account ? 0 : guardians.length,
      schools: schools
        .filter(({ codes }) => codes.includes('STUDENT'))
        .map(({ school }) => school.name),
      presence,
      passages,
    };
  }

  /** Ota-ona so‘rovi. Ochiq so‘rov yoki bog‘lanish bo‘lsa, yangisi ochilmaydi. */
  async request(
    guardianId: string,
    { publicId, relationship }: LinkDto,
  ): Promise<{ studentId: string; opened: boolean }> {
    const student = await this.prisma.person.findFirst({
      where: { publicId, ...activeStudent() },
    });
    // O‘quvchi bo‘lmagan va mavjud bo‘lmagan ID ga javob bir xil.
    if (!student || student.id === guardianId) {
      throw invalidId(
        HttpStatus.NOT_FOUND,
        'STUDENT_NOT_FOUND',
        'Bunday ID raqamli o‘quvchi topilmadi.',
      );
    }
    await this.assertNotStudent(guardianId);
    return this.prisma.$transaction(async (tx) => {
      // Cheklov va takror parallel so‘rovda ham to‘g‘ri sanalsin.
      await tx.$queryRaw`SELECT 1 FROM "Person" WHERE "id" = ${guardianId}::uuid FOR UPDATE`;
      const links = await tx.guardianLink.findMany({
        where: { guardianId, status: { not: 'ENDED' } },
      });
      const same = links.filter((link) => link.studentId === student.id);
      if (same.some((link) => link.status !== 'REJECTED')) {
        return { studentId: student.id, opened: false };
      }
      if (same.length > 0) {
        throw invalidId(
          HttpStatus.CONFLICT,
          'GUARDIAN_REQUEST_REJECTED',
          'Bu so‘rov rad etilgan. Maktabga murojaat qiling.',
        );
      }
      if (links.filter((l) => l.status === 'PENDING').length >= MAX_PENDING) {
        throw invalidId(
          HttpStatus.CONFLICT,
          'TOO_MANY_GUARDIAN_REQUESTS',
          'Javob kutayotgan so‘rovlar juda ko‘p. Avval ularga javobni kuting.',
        );
      }
      const { count } = await tx.guardianLink.createMany({
        data: {
          guardianId,
          studentId: student.id,
          relationship,
          status: 'PENDING',
          addedByStudent: false,
          startsOn: today(),
        },
        // Shu payt farzandning o‘zi qo‘shib ulgurgan bo‘lishi mumkin.
        skipDuplicates: true,
      });
      return { studentId: student.id, opened: count > 0 };
    });
  }

  /** Ota-ona so‘rovini qaytarib oladi yoki bog‘lanishni uzadi. */
  endOwn(guardianId: string, id: string) {
    return this.end({ id, guardianId }, ['PENDING', 'ACTIVE']);
  }

  /** O‘quvchiga kelgan so‘rovlar va bog‘langan ota-onasi. */
  async listGuardians(studentId: string): Promise<GuardianDto[]> {
    const links = await this.prisma.guardianLink.findMany({
      where: { studentId, status: { in: ['PENDING', 'ACTIVE'] } },
      include: { guardian: personName },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return links.map(({ guardian, ...link }) => ({
      id: link.id,
      status: link.status as GuardianDto['status'],
      relationship: link.relationship,
      createdAt: link.createdAt.toISOString(),
      ...guardian,
    }));
  }

  /** Farzand qo‘shishdan oldin adashmaganini tekshiradi. */
  async candidate(
    studentId: string,
    publicId: string,
  ): Promise<{ publicId: string; shortName: string }> {
    const person = await this.findGuardian(studentId, publicId);
    return { publicId, shortName: shortName(person.fullName) };
  }

  /** Farzand o‘zi qo‘shadi: ota-onadan so‘ralmaydi, uning kutayotgan so‘rovi bo‘lsa qabul qilinadi. */
  async add(
    studentId: string,
    { publicId, relationship }: LinkDto,
  ): Promise<{ guardianId: string; opened: boolean }> {
    const { id: guardianId } = await this.findGuardian(studentId, publicId);
    const accepted = await this.prisma.guardianLink.updateMany({
      where: { guardianId, studentId, status: 'PENDING' },
      data: { status: 'ACTIVE', relationship, startsOn: today() },
    });
    if (accepted.count > 0) return { guardianId, opened: true };
    const { count } = await this.prisma.guardianLink.createMany({
      data: {
        guardianId,
        studentId,
        relationship,
        status: 'ACTIVE',
        addedByStudent: true,
        startsOn: today(),
      },
      skipDuplicates: true,
    });
    return { guardianId, opened: count > 0 };
  }

  accept(studentId: string, id: string) {
    return this.answer(studentId, id, { status: 'ACTIVE', startsOn: today() });
  }

  reject(studentId: string, id: string, rejectionReason: string) {
    return this.answer(studentId, id, { status: 'REJECTED', rejectionReason });
  }

  /** Bir xil javob takrorlansa o‘zgarish bo‘lmaydi, boshqa holatdagi so‘rovga javob berib bo‘lmaydi. */
  private async answer(
    studentId: string,
    id: string,
    data: {
      status: 'ACTIVE' | 'REJECTED';
    } & Prisma.GuardianLinkUpdateManyMutationInput,
  ): Promise<{ guardianId: string; changed: boolean }> {
    const { count } = await this.prisma.guardianLink.updateMany({
      where: { id, studentId, status: 'PENDING' },
      data,
    });
    const link = await this.prisma.guardianLink.findFirst({
      where: { id, studentId },
    });
    if (!link) throw new NotFoundException();
    if (link.status !== data.status) {
      throw new AppException(
        HttpStatus.CONFLICT,
        'GUARDIAN_REQUEST_CLOSED',
        'Bu so‘rovga endi javob berib bo‘lmaydi.',
      );
    }
    return { guardianId: link.guardianId, changed: count > 0 };
  }

  /** Maktab o‘quvchilarining bog‘lanishlari. Sabab rollar daraxti bo‘yicha ochiladi. */
  async listForSchool(
    schoolId: string,
    viewer: Actor & { personId: string },
    { search, ...query }: SchoolLinksQueryDto,
  ): Promise<Page<SchoolLink>> {
    const matches: Prisma.PersonWhereInput = {
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { publicId: { startsWith: search?.replace(/\s/g, '') } },
      ],
    };
    const links = await this.prisma.guardianLink.findMany({
      where: {
        status: { not: 'ENDED' },
        student: {
          ...activeStudent(schoolId),
          AND: viewer.access.students('GUARDIANS_VIEW'),
        },
        ...(search && { OR: [{ student: matches }, { guardian: matches }] }),
      },
      include: {
        guardian: personName,
        student: {
          select: {
            ...personName.select,
            memberships: { where: { schoolId, ...effective() } },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...pageArgs(query),
    });
    const page = toPage(links, query.limit);
    const tree = await this.schoolRoles.tree(schoolId);
    return {
      ...page,
      items: page.items.map(({ guardian, student, ...link }) => {
        const roles = student.memberships.map(({ roleId }) => roleId);
        // Rad etilgan odamning o‘zi shu maktabda ishlasa ham, sababni ko‘rmaydi.
        const visible =
          viewer.personId !== link.guardianId &&
          outranks(tree, viewer.roleIds, roles);
        return {
          id: link.id,
          status: link.status as SchoolLink['status'],
          relationship: link.relationship,
          createdAt: link.createdAt.toISOString(),
          addedByStudent: link.addedByStudent,
          student: { publicId: student.publicId, fullName: student.fullName },
          guardian,
          rejectionReason: visible ? link.rejectionReason : null,
          reasonHidden: link.rejectionReason !== null && !visible,
        };
      }),
    };
  }

  /** Administrator noto‘g‘ri bog‘lanishni uzadi. Rad javobini yopsa, ota-ona qayta so‘ray oladi. */
  endForSchool(schoolId: string, id: string, access: Access) {
    const student = {
      ...activeStudent(schoolId),
      AND: access.students('GUARDIANS_MANAGE'),
    };
    return this.end({ id, student }, ['PENDING', 'ACTIVE', 'REJECTED']);
  }

  private async end(
    where: Prisma.GuardianLinkWhereInput,
    from: GuardianLinkStatus[],
  ) {
    const link = await this.prisma.guardianLink.findFirst({ where });
    if (!link) throw new NotFoundException();
    return this.prisma.$transaction(async (tx) => {
      // Ikki ota-ona bir vaqtda uzsa ham, hisobi yo‘q farzand egasiz qolmasin.
      await tx.$queryRaw`SELECT 1 FROM "Person" WHERE "id" = ${link.studentId}::uuid FOR UPDATE`;
      const { count } = await tx.guardianLink.updateMany({
        where: { id: link.id, status: { in: from } },
        data: { status: 'ENDED', endsOn: today() },
      });
      if (count > 0 && link.status === 'ACTIVE') {
        const cared = await tx.person.findFirst({
          where: {
            id: link.studentId,
            OR: [
              { account: { isNot: null } },
              { guardians: { some: { status: 'ACTIVE' } } },
            ],
          },
        });
        if (!cared) {
          throw new AppException(
            HttpStatus.CONFLICT,
            'CHILD_NEEDS_GUARDIAN',
            'Farzandning o‘z hisobi yo‘q. Avval hisobni unga topshiring yoki boshqa ota-onasini bog‘lang.',
          );
        }
      }
      return { link, ended: count > 0 };
    });
  }

  private async findGuardian(studentId: string, publicId: string) {
    const student = await this.prisma.person.findFirst({
      where: { id: studentId, ...activeStudent() },
    });
    if (!student) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'NOT_A_STUDENT',
        'Ota-onani faqat maktab o‘quvchisi qo‘sha oladi.',
      );
    }
    const person = await this.prisma.person.findUnique({ where: { publicId } });
    if (!person || person.id === studentId) {
      throw invalidId(
        HttpStatus.NOT_FOUND,
        'PERSON_NOT_FOUND',
        'Bunday ID topilmadi.',
      );
    }
    await this.assertNotStudent(person.id);
    return person;
  }

  /** Bolalar bir-birini ota-ona qilib qo‘shmasin. */
  async assertNotStudent(personId: string): Promise<void> {
    const student = await this.prisma.person.findFirst({
      where: { id: personId, ...activeStudent() },
    });
    if (student) {
      throw invalidId(
        HttpStatus.CONFLICT,
        'GUARDIAN_IS_STUDENT',
        'O‘quvchi ota-ona sifatida bog‘lanmaydi.',
      );
    }
  }
}
