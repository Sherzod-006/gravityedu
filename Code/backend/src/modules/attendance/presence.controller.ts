import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import type { SchoolRoles } from '../people/memberships.service.js';
import {
  AllowRoles,
  CurrentMembership,
  SchoolMemberGuard,
} from '../schools/school-member.guard.js';
import { PassageDto } from './presence.dto.js';
import {
  type Passage,
  type Presence,
  PresenceService,
  type PresentCounts,
  type Whereabouts,
} from './presence.service.js';

@Controller('me/presence')
@UseGuards(SessionGuard)
export class MyPresenceController {
  constructor(private readonly presence: PresenceService) {}

  /** Navbar va profildagi chiroq. */
  @Get()
  @Header('Cache-Control', 'no-store')
  async read(
    @CurrentUser() { personId }: UserDto,
  ): Promise<{ presence: Whereabouts | null }> {
    return { presence: await this.presence.whereabouts(personId) };
  }
}

@Controller('schools/:schoolId')
@UseGuards(SessionGuard, SchoolMemberGuard)
export class PresenceController {
  constructor(private readonly presence: PresenceService) {}

  /** Turniket ekrani: hozircha uni maktab administratori ochadi. */
  @Post('gate-passages')
  @HttpCode(200)
  @AllowRoles('SCHOOL_ADMIN')
  pass(
    @Param('schoolId') schoolId: string,
    @Body() { code }: PassageDto,
  ): Promise<Passage> {
    return this.presence.pass(schoolId, code);
  }

  @Get('my-presence')
  @Header('Cache-Control', 'no-store')
  async mine(
    @CurrentUser() { personId }: UserDto,
    @CurrentMembership() { school, roles }: SchoolRoles,
  ): Promise<{ presence: Presence | null }> {
    return { presence: await this.presence.mine(school.id, personId, roles) };
  }

  @Get('presence')
  @Header('Cache-Control', 'no-store')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  counts(@Param('schoolId') schoolId: string): Promise<PresentCounts> {
    return this.presence.counts(schoolId);
  }
}
