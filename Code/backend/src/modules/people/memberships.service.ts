import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { AppException } from '../../common/errors/app.exception.js';
import {
  type Page,
  pageArgs,
  toPage,
} from '../../common/pagination/pagination.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AssignRoleDto, MemberListQueryDto } from './memberships.dto.js';
import {
  Access,
  currentYear,
  type Grant,
  type Permission,
} from './permissions.js';
import { memberPhotoUrl } from './photos.service.js';
import {
  type RoleCode,
  roleLabel,
  scopeOf,
  STAFF_ROLES,
  type SystemRoleCode,
  UNASSIGNABLE_ROLES,
} from './roles.js';
import { type Actor, SchoolRolesService } from './school-roles.service.js';

/** Kabinet: interfeys uchun rollar va huquqlar. `roles` — tizim rolining kodi yoki maktab bergan nom. */
export interface SchoolRoles {
  school: { id: string; name: string };
  roles: string[];
  permissions: Permission[];
}

/** Shaxsning maktabdagi o‘rni, server ichida ishlatiladi. */
export interface SchoolAccess extends Actor {
  school: { id: string; name: string };
  roles: string[];
  codes: RoleCode[];
}

export const toSchoolRoles = ({
  school,
  roles,
  access,
}: SchoolAccess): SchoolRoles => ({
  school,
  roles,
  permissions: access.list(),
});

export interface MemberRole {
  id: string;
  roleId: string;
  roleCode: RoleCode;
  /** Maktab qo‘shgan rolning nomi, tizim rolida `null`. */
  name: string | null;
  startsOn: string;
}

/** So‘ragan odam shu rolni bekor qila oladimi, interfeys tugmasi uchun. */
export type MemberView = Omit<Member, 'roles'> & {
  roles: (MemberRole & { canEnd: boolean })[];
};

export interface Member {
  id: string;
  publicId: string;
  fullName: string;
  photoUrl: string | null;
  roles: MemberRole[];
}

/** Bugun amal qiladigan a’zolik: holati faol va muddati ichida. */
export function effective(): Prisma.SchoolMembershipWhereInput {
  const day = today();
  return {
    status: 'ACTIVE',
    startsOn: { lte: day },
    OR: [{ endsOn: null }, { endsOn: { gte: day } }],
  };
}

const memberInclude = (where: Prisma.SchoolMembershipWhereInput) =>
  ({
    photo: { select: { updatedAt: true } },
    memberships: {
      where,
      include: { role: { select: { name: true } } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    },
  }) satisfies Prisma.PersonInclude;

type PersonWithRoles = Prisma.PersonGetPayload<{
  include: ReturnType<typeof memberInclude>;
}>;

const toMember = (schoolId: string, person: PersonWithRoles): Member => ({
  id: person.id,
  publicId: person.publicId,
  fullName: person.fullName,
  photoUrl: memberPhotoUrl(schoolId, person.publicId, person.photo),
  roles: person.memberships.map(({ id, roleId, roleCode, role, startsOn }) => ({
    id,
    roleId,
    roleCode: roleCode as RoleCode,
    name: role.name,
    startsOn: startsOn.toISOString().slice(0, 10),
  })),
});

@Injectable()
export class MembershipsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly schoolRoles: SchoolRolesService,
  ) {}

  /** Shaxsning amaldagi maktablari: har birida rollari va ulardan yig‘ilgan huquqlari. */
  async listSchools(
    personId: string,
    schoolId?: string,
  ): Promise<SchoolAccess[]> {
    const memberships = await this.prisma.schoolMembership.findMany({
      where: { personId, schoolId, ...effective() },
      include: {
        school: { select: { id: true, name: true } },
        role: true,
        homeroomOf: {
          where: { academicYear: currentYear() },
          select: { id: true },
        },
      },
      orderBy: [
        { school: { name: 'asc' } },
        { createdAt: 'asc' },
        { id: 'asc' },
      ],
    });
    // Sinf rahbarligi a’zolik emas: sinfga biriktirilgan o‘qituvchiga shu rolning huquqi qo‘shiladi.
    const homerooms = memberships.filter(
      ({ roleCode, homeroomOf }) =>
        roleCode === 'TEACHER' && homeroomOf.length > 0,
    );
    const homeroomRoles =
      homerooms.length > 0
        ? await this.prisma.schoolRole.findMany({
            where: {
              code: 'HOMEROOM_TEACHER',
              schoolId: { in: homerooms.map((item) => item.schoolId) },
            },
          })
        : [];
    return [...new Set(memberships.map((item) => item.schoolId))].map((id) => {
      const held = memberships.filter((item) => item.schoolId === id);
      const homeroom = homeroomRoles.find((role) => role.schoolId === id);
      const classIds = homerooms
        .filter((item) => item.schoolId === id)
        .flatMap(({ homeroomOf }) => homeroomOf.map((group) => group.id));
      const roles = [
        ...held.map(({ role }) => role),
        ...(homeroom ? [homeroom] : []),
      ];
      const grants: Grant[] = roles.map((role) => ({
        permissions: role.permissions as Permission[],
        scope:
          role === homeroom
            ? { kind: 'classes', ids: classIds }
            : scopeOf(role),
      }));
      return {
        school: held[0].school,
        roles: roles.map(roleLabel),
        codes: roles.map(({ code }) => code as RoleCode),
        roleIds: held.map(({ roleId }) => roleId),
        access: new Access(id, grants),
      };
    });
  }

  /** Maktabning amaldagi xodimlari yoki o‘quvchilari, ism bo‘yicha. */
  async listMembers(
    schoolId: string,
    access: Access,
    { group, search, limit, cursor }: MemberListQueryDto,
  ): Promise<Page<Member>> {
    const where: Prisma.SchoolMembershipWhereInput = {
      schoolId,
      roleCode: { in: group === 'staff' ? [...STAFF_ROLES] : ['STUDENT'] },
      ...effective(),
    };
    const people = await this.prisma.person.findMany({
      where: {
        memberships: { some: where },
        // Doirasi cheklangan rahbar faqat o‘z sinflarining o‘quvchisini ko‘radi.
        AND: group === 'students' ? access.students('STUDENTS_VIEW') : {},
        ...(search && {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            // ID ekranda ikkiga bo‘lib ko‘rsatiladi: "4827 1935".
            { publicId: { startsWith: search.replace(/\s/g, '') } },
          ],
        }),
      },
      include: memberInclude(where),
      orderBy: [{ fullName: 'asc' }, { id: 'asc' }],
      ...pageArgs({ limit, cursor }),
    });
    const page = toPage(people, limit);
    return {
      ...page,
      items: page.items.map((person) => toMember(schoolId, person)),
    };
  }

  /** ID bo‘yicha shaxs va uning shu maktabdagi rollari. Aloqa ma’lumotlari qaytmaydi. */
  async findPerson(schoolId: string, publicId: string): Promise<Member> {
    const person = await this.prisma.person.findUnique({
      where: { publicId },
      include: memberInclude({ schoolId, ...effective() }),
    });
    if (!person) {
      const message = 'Bunday ID topilmadi.';
      throw new AppException(
        HttpStatus.NOT_FOUND,
        'PERSON_NOT_FOUND',
        message,
        { publicId: [message] },
      );
    }
    return toMember(schoolId, person);
  }

  /**
   * So‘ragan odamga ochiq a’zo: xodimni `STAFF_VIEW`, o‘quvchini `STUDENTS_VIEW` doirasi ochadi.
   * Doiradan tashqaridagi odam topilmagan hisoblanadi.
   */
  async findMember(
    schoolId: string,
    publicId: string,
    access: Access,
  ): Promise<Member> {
    const membership = { schoolId, ...effective() };
    const person = await this.prisma.person.findFirst({
      where: {
        publicId,
        OR: [
          ...(access.can('STAFF_VIEW')
            ? [
                {
                  memberships: {
                    some: { ...membership, roleCode: { not: 'STUDENT' } },
                  },
                },
              ]
            : []),
          {
            memberships: { some: { ...membership, roleCode: 'STUDENT' } },
            AND: access.students('STUDENTS_VIEW'),
          },
        ],
      },
      include: memberInclude(membership),
    });
    if (!person) throw new NotFoundException();
    return toMember(schoolId, person);
  }

  /** Faoliyat tarixi ochiqmi: huquq doirasida va daraxtda o‘zidan pastda, yoki o‘ziniki. */
  async canSeeActivity(
    schoolId: string,
    viewer: Actor & { personId: string },
    member: Member,
  ): Promise<boolean> {
    if (!viewer.access.can('ACTIVITY_VIEW')) return false;
    if (viewer.personId === member.id) return true;
    const inScope =
      viewer.access.canAll('ACTIVITY_VIEW') ||
      (await this.prisma.person.count({
        where: {
          AND: [{ id: member.id }, viewer.access.students('ACTIVITY_VIEW')],
        },
      })) > 0;
    return (
      inScope &&
      (await this.schoolRoles.outranks(
        schoolId,
        viewer.roleIds,
        member.roles.map(({ roleId }) => roleId),
      ))
    );
  }

  async withEndable<T extends Member>(
    schoolId: string,
    members: T[],
    actor: Actor,
  ): Promise<(T & MemberView)[]> {
    const endable = await this.schoolRoles.endableIds(schoolId, actor);
    return members.map((member) => ({
      ...member,
      roles: member.roles.map((role) => ({
        ...role,
        canEnd: endable.has(role.roleId),
      })),
    }));
  }

  /** ID orqali rol beradi. Takroriy so‘rov mavjud a’zolikni o‘zgartirmaydi. */
  async assign(
    schoolId: string,
    { publicId, roleId, roleCode }: AssignRoleDto,
    actor: Actor,
  ): Promise<{ member: Member; opened: boolean; role: string }> {
    const role = await this.schoolRoles.assertAssignable(
      schoolId,
      roleCode ? await this.schoolRoles.idOf(schoolId, roleCode) : roleId,
      actor,
    );
    const { id } = await this.findPerson(schoolId, publicId);
    const opened = await this.openRole(id, schoolId, role);
    return {
      member: await this.findPerson(schoolId, publicId),
      opened,
      role: role.label,
    };
  }

  /** Rolni bugundan tugatadi, yozuv tarixda qoladi. Takroriy so‘rov hech narsani o‘zgartirmaydi. */
  async end(
    schoolId: string,
    membershipId: string,
    actor: Actor,
  ): Promise<{
    personId: string;
    roleCode: string;
    role: string;
    ended: boolean;
  }> {
    const membership = await this.prisma.schoolMembership.findUnique({
      where: { id: membershipId, schoolId },
      include: { role: true },
    });
    if (!membership) throw new NotFoundException();
    const { personId, roleCode, roleId, role, startsOn, status } = membership;
    if (UNASSIGNABLE_ROLES.includes(roleCode as RoleCode))
      throw this.schoolRoles.notAssignable();
    // O‘chirilgan rolning yozuvi allaqachon tugagan, takror so‘rov xato emas.
    const endable = await this.schoolRoles.endableIds(schoolId, actor);
    if (!endable.has(roleId) && !(role.archivedAt && status === 'ENDED'))
      throw this.schoolRoles.tooHigh();
    const day = today();
    const { count } = await this.prisma.schoolMembership.updateMany({
      where: { id: membershipId, status: { not: 'ENDED' } },
      data: { status: 'ENDED', endsOn: startsOn > day ? startsOn : day },
    });
    return { personId, roleCode, role: roleLabel(role), ended: count > 0 };
  }

  /** Tizim rolida faol a’zolik ochadi, huquq tekshirmaydi: seed va ichki jarayonlar uchun. */
  async open(
    personId: string,
    schoolId: string,
    code: SystemRoleCode,
  ): Promise<boolean> {
    const id = await this.schoolRoles.idOf(schoolId, code);
    return this.openRole(personId, schoolId, { id, code });
  }

  /** Shu rol allaqachon ochiq bo‘lsa, hech narsa o‘zgarmaydi. */
  private openRole(
    personId: string,
    schoolId: string,
    { id: roleId, code: roleCode }: { id: string; code: RoleCode },
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      // Shu payt o‘chirilayotgan rolga odam qo‘shilib qolmasin (school-roles.service.ts, archive).
      const [active] = await tx.$queryRaw<unknown[]>`
        SELECT 1 FROM "SchoolRole" WHERE "id" = ${roleId}::uuid AND "archivedAt" IS NULL FOR SHARE`;
      if (!active) throw new NotFoundException();
      // Muddati o‘tgan yozuv ochiq qolsa yangisiga joy bermaydi.
      await tx.schoolMembership.updateMany({
        where: { personId, roleId, status: 'ACTIVE', endsOn: { lt: today() } },
        data: { status: 'ENDED' },
      });
      const { count } = await tx.schoolMembership.createMany({
        data: {
          personId,
          schoolId,
          roleId,
          roleCode,
          startsOn: today(),
          status: 'ACTIVE',
        },
        skipDuplicates: true,
      });
      return count > 0;
    });
  }
}
