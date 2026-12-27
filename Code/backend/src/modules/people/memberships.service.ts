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
import type { MemberListQueryDto } from './memberships.dto.js';
import { memberPhotoUrl } from './photos.service.js';
import { ASSIGNABLE_ROLES, type RoleCode, STAFF_ROLES } from './roles.js';

export interface SchoolRoles {
  school: { id: string; name: string };
  roles: RoleCode[];
}

export interface MemberRole {
  id: string;
  roleCode: RoleCode;
  startsOn: string;
}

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
    memberships: { where, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
  }) satisfies Prisma.PersonInclude;

type PersonWithRoles = Prisma.PersonGetPayload<{
  include: ReturnType<typeof memberInclude>;
}>;

const toMember = (schoolId: string, person: PersonWithRoles): Member => ({
  id: person.id,
  publicId: person.publicId,
  fullName: person.fullName,
  photoUrl: memberPhotoUrl(schoolId, person.publicId, person.photo),
  roles: person.memberships.map(({ id, roleCode, startsOn }) => ({
    id,
    roleCode: roleCode as RoleCode,
    startsOn: startsOn.toISOString().slice(0, 10),
  })),
});

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Shaxsning amaldagi maktablari, har biri rollari bilan. */
  async listSchools(
    personId: string,
    schoolId?: string,
  ): Promise<SchoolRoles[]> {
    const memberships = await this.prisma.schoolMembership.findMany({
      where: { personId, schoolId, ...effective() },
      include: { school: { select: { id: true, name: true } } },
      orderBy: [
        { school: { name: 'asc' } },
        { createdAt: 'asc' },
        { id: 'asc' },
      ],
    });
    const schools = new Map<string, SchoolRoles>();
    for (const { school, roleCode } of memberships) {
      const entry = schools.get(school.id) ?? { school, roles: [] };
      entry.roles.push(roleCode as RoleCode);
      schools.set(school.id, entry);
    }
    return [...schools.values()];
  }

  /** Maktabning amaldagi xodimlari yoki o‘quvchilari, ism bo‘yicha. */
  async listMembers(
    schoolId: string,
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

  /** Maktabning amaldagi a’zosi. Roli yo‘q odam topilmagan hisoblanadi. */
  async findMember(schoolId: string, publicId: string): Promise<Member> {
    const person = await this.findPerson(schoolId, publicId);
    if (person.roles.length === 0) throw new NotFoundException();
    return person;
  }

  /** ID orqali rol beradi. Takroriy so‘rov mavjud a’zolikni o‘zgartirmaydi. */
  async assign(
    schoolId: string,
    publicId: string,
    roleCode: RoleCode,
  ): Promise<{ member: Member; opened: boolean }> {
    const { id } = await this.findPerson(schoolId, publicId);
    const opened = await this.open(id, schoolId, roleCode);
    return { member: await this.findPerson(schoolId, publicId), opened };
  }

  /** Rolni bugundan tugatadi, yozuv tarixda qoladi. Takroriy so‘rov hech narsani o‘zgartirmaydi. */
  async end(
    schoolId: string,
    membershipId: string,
  ): Promise<{ personId: string; roleCode: string; ended: boolean }> {
    const membership = await this.prisma.schoolMembership.findUnique({
      where: { id: membershipId, schoolId },
    });
    if (!membership) throw new NotFoundException();
    if (!ASSIGNABLE_ROLES.includes(membership.roleCode as RoleCode)) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'ROLE_NOT_ASSIGNABLE',
        'Bu rol maktab ichida berilmaydi va bekor qilinmaydi.',
      );
    }
    const day = today();
    const { startsOn } = membership;
    const { count } = await this.prisma.schoolMembership.updateMany({
      where: { id: membershipId, status: { not: 'ENDED' } },
      data: { status: 'ENDED', endsOn: startsOn > day ? startsOn : day },
    });
    const { personId, roleCode } = membership;
    return { personId, roleCode, ended: count > 0 };
  }

  /** Faol a’zolik ochadi. Shu rol allaqachon ochiq bo‘lsa, hech narsa o‘zgarmaydi. */
  async open(
    personId: string,
    schoolId: string,
    roleCode: RoleCode,
  ): Promise<boolean> {
    // Muddati o‘tgan yozuv ochiq qolsa yangisiga joy bermaydi.
    await this.prisma.schoolMembership.updateMany({
      where: {
        personId,
        schoolId,
        roleCode,
        status: 'ACTIVE',
        endsOn: { lt: today() },
      },
      data: { status: 'ENDED' },
    });
    const { count } = await this.prisma.schoolMembership.createMany({
      data: {
        personId,
        schoolId,
        roleCode,
        startsOn: today(),
        status: 'ACTIVE',
      },
      skipDuplicates: true,
    });
    return count > 0;
  }
}
