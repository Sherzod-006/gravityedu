import { Controller, Get, Header, UseGuards } from '@nestjs/common';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import {
  MembershipsService,
  type SchoolAccess,
  type SchoolRoles,
  toSchoolRoles,
} from '../people/memberships.service.js';
import { CurrentMembership, SchoolMemberGuard } from './school-member.guard.js';

@Controller()
@UseGuards(SessionGuard)
export class SchoolsController {
  constructor(private readonly memberships: MembershipsService) {}

  /** Kirgan shaxsning kabinetlari. Bitta shaxsda kam bo‘lgani uchun sahifalanmaydi. */
  @Get('me/schools')
  @Header('Cache-Control', 'no-store')
  async mine(
    @CurrentUser() user: UserDto,
  ): Promise<{ items: SchoolRoles[]; nextCursor: null }> {
    return {
      items: (await this.memberships.listSchools(user.personId)).map(
        toSchoolRoles,
      ),
      nextCursor: null,
    };
  }

  @Get('schools/:schoolId/workspace')
  @Header('Cache-Control', 'no-store')
  @UseGuards(SchoolMemberGuard)
  workspace(@CurrentMembership() membership: SchoolAccess): SchoolRoles {
    return toSchoolRoles(membership);
  }
}
