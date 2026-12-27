import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Page } from '../../common/pagination/pagination.js';
import { ActivityService } from '../activity/activity.service.js';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import type { SchoolRoles } from '../people/memberships.service.js';
import { STAFF_ROLES } from '../people/roles.js';
import {
  AllowRoles,
  CurrentMembership,
  SchoolMemberGuard,
} from '../schools/school-member.guard.js';
import {
  type ChildLink,
  type GuardianDto,
  GuardianLinksService,
  type SchoolLink,
} from './guardian-links.service.js';
import { LinkDto, RejectDto, SchoolLinksQueryDto } from './guardians.dto.js';

// Bitta odamda kam bo‘lgani uchun sahifalanmaydi.
interface FullList<T> {
  items: T[];
  nextCursor: null;
}

/** Ota-ona tomoni: "Farzandlarim". */
@Controller('me/children')
@UseGuards(SessionGuard)
export class MyChildrenController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@CurrentUser() user: UserDto): Promise<FullList<ChildLink>> {
    return {
      items: await this.links.listChildren(user.personId),
      nextCursor: null,
    };
  }

  @Post()
  async request(
    @CurrentUser() user: UserDto,
    @Body() body: LinkDto,
  ): Promise<FullList<ChildLink>> {
    const { opened } = await this.links.request(user.personId, body);
    // Kimga yuborilgani yozilmaydi: tarixda farzandning ismi ko‘rinib qolardi.
    if (opened) await this.activity.record(user.personId, 'GUARDIAN_REQUESTED');
    return this.list(user);
  }

  @Delete(':id')
  async end(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FullList<ChildLink>> {
    const { link, ended } = await this.links.endOwn(user.personId, id);
    if (ended) {
      await this.activity.record(user.personId, 'GUARDIAN_ENDED', {
        subjectId: link.status === 'ACTIVE' ? link.studentId : undefined,
      });
    }
    return this.list(user);
  }
}

/** Farzand tomoni: "Ota-onam". */
@Controller('me/guardians')
@UseGuards(SessionGuard)
export class MyGuardiansController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@CurrentUser() user: UserDto): Promise<FullList<GuardianDto>> {
    return {
      items: await this.links.listGuardians(user.personId),
      nextCursor: null,
    };
  }

  /** Qo‘shishdan oldin tekshirish uchun: faqat qisqa ism. */
  @Get('candidates/:publicId')
  @Header('Cache-Control', 'no-store')
  candidate(
    @CurrentUser() user: UserDto,
    @Param('publicId') publicId: string,
  ): Promise<{ publicId: string; shortName: string }> {
    return this.links.candidate(user.personId, publicId);
  }

  @Post()
  async add(
    @CurrentUser() user: UserDto,
    @Body() body: LinkDto,
  ): Promise<FullList<GuardianDto>> {
    const { guardianId, opened } = await this.links.add(user.personId, body);
    if (opened) {
      await this.activity.record(user.personId, 'GUARDIAN_ADDED', {
        subjectId: guardianId,
      });
    }
    return this.list(user);
  }

  @Post(':id/accept')
  @HttpCode(200)
  async accept(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FullList<GuardianDto>> {
    const { guardianId, changed } = await this.links.accept(user.personId, id);
    if (changed) {
      await this.activity.record(user.personId, 'GUARDIAN_ACCEPTED', {
        subjectId: guardianId,
      });
    }
    return this.list(user);
  }

  @Post(':id/reject')
  @HttpCode(200)
  async reject(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { reason }: RejectDto,
  ): Promise<FullList<GuardianDto>> {
    const { guardianId, changed } = await this.links.reject(
      user.personId,
      id,
      reason,
    );
    if (changed) {
      await this.activity.record(user.personId, 'GUARDIAN_REJECTED', {
        subjectId: guardianId,
      });
    }
    return this.list(user);
  }
}

/** Maktab tomoni: xodimlar ko‘radi, bog‘lanishni administrator uzadi. */
@Controller('schools/:schoolId/guardian-links')
@UseGuards(SessionGuard, SchoolMemberGuard)
@AllowRoles('SCHOOL_ADMIN')
export class SchoolGuardiansController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @AllowRoles(...STAFF_ROLES)
  list(
    @CurrentUser() { personId }: UserDto,
    @CurrentMembership() { school, roles }: SchoolRoles,
    @Query() query: SchoolLinksQueryDto,
  ): Promise<Page<SchoolLink>> {
    return this.links.listForSchool(school.id, { personId, roles }, query);
  }

  @Delete(':id')
  async end(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; status: 'ENDED' }> {
    const { link, ended } = await this.links.endForSchool(schoolId, id);
    if (ended) {
      await this.activity.record(user.personId, 'GUARDIAN_ENDED', {
        subjectId: link.guardianId,
        schoolId,
      });
    }
    return { id, status: 'ENDED' };
  }
}
