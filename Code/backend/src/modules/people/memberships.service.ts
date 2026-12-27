import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { RoleCode } from './roles.js';

export interface SchoolRoles {
  school: { id: string; name: string };
  roles: RoleCode[];
}

/** Bugun amal qiladigan a’zolik: holati faol va muddati ichida. */
function effective(): Prisma.SchoolMembershipWhereInput {
  const day = today();
  return {
    status: 'ACTIVE',
    startsOn: { lte: day },
    OR: [{ endsOn: null }, { endsOn: { gte: day } }],
  };
}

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

  /** Faol a’zolik ochadi. Shu rol allaqachon ochiq bo‘lsa, hech narsa o‘zgarmaydi. */
  async open(
    personId: string,
    schoolId: string,
    roleCode: RoleCode,
  ): Promise<void> {
    await this.prisma.schoolMembership.createMany({
      data: {
        personId,
        schoolId,
        roleCode,
        startsOn: today(),
        status: 'ACTIVE',
      },
      skipDuplicates: true,
    });
  }
}
