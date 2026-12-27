import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ActivityService } from '../activity/activity.service.js';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import type { SchoolAccess } from '../people/memberships.service.js';
import { SchoolRoleDto } from '../people/school-roles.dto.js';
import {
  SchoolRolesService,
  type SchoolRoleView,
} from '../people/school-roles.service.js';
import {
  Allow,
  CurrentMembership,
  SchoolMemberGuard,
} from './school-member.guard.js';

interface RoleList {
  items: SchoolRoleView[];
  nextCursor: null;
}

/** Maktab rollari. Har o‘zgarish butun daraxtni qaytaradi: bitta tahrir boshqa rollarga ham ta’sir qiladi. */
@Controller('schools/:schoolId/roles')
@UseGuards(SessionGuard, SchoolMemberGuard)
@Allow('ROLES_MANAGE')
export class SchoolRolesController {
  constructor(
    private readonly roles: SchoolRolesService,
    private readonly activity: ActivityService,
  ) {}

  /** Rol beradigan odamga ham kerak: qaysi rolni bera olishini shu ro‘yxatdan biladi. */
  @Get()
  @Header('Cache-Control', 'no-store')
  @Allow('ROLES_MANAGE', 'STAFF_ASSIGN')
  async list(@CurrentMembership() membership: SchoolAccess): Promise<RoleList> {
    return {
      items: await this.roles.list(membership.school.id, membership),
      nextCursor: null,
    };
  }

  @Post()
  async create(
    @CurrentUser() user: UserDto,
    @CurrentMembership() membership: SchoolAccess,
    @Body() body: SchoolRoleDto,
  ): Promise<RoleList> {
    await this.roles.create(membership.school.id, body, membership);
    await this.record(user, 'ROLE_CREATED', membership, body.name as string);
    return this.list(membership);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: UserDto,
    @CurrentMembership() membership: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SchoolRoleDto,
  ): Promise<RoleList> {
    const label = await this.roles.update(
      membership.school.id,
      id,
      body,
      membership,
    );
    await this.record(user, 'ROLE_CHANGED', membership, label);
    return this.list(membership);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: UserDto,
    @CurrentMembership() membership: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RoleList> {
    const label = await this.roles.archive(
      membership.school.id,
      id,
      membership,
    );
    await this.record(user, 'ROLE_DELETED', membership, label);
    return this.list(membership);
  }

  private record(
    { personId }: UserDto,
    action: Parameters<ActivityService['record']>[1],
    { school }: SchoolAccess,
    label: string,
  ): Promise<void> {
    return this.activity.record(personId, action, {
      details: [label],
      schoolId: school.id,
    });
  }
}
