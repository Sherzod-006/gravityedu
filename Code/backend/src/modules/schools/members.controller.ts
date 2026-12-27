import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AppException } from '../../common/errors/app.exception.js';
import { ListQueryDto, type Page } from '../../common/pagination/pagination.js';
import { EnrollmentsService } from '../academics/enrollments.service.js';
import {
  type ActivityDto,
  ActivityService,
} from '../activity/activity.service.js';
import {
  type Presence,
  PresenceService,
} from '../attendance/presence.service.js';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import {
  AssignRoleDto,
  MemberListQueryDto,
} from '../people/memberships.dto.js';
import {
  type MemberView,
  MembershipsService,
  type SchoolAccess,
} from '../people/memberships.service.js';
import { PhotosService } from '../people/photos.service.js';
import {
  Allow,
  CurrentMembership,
  SchoolMemberGuard,
} from './school-member.guard.js';

const denied = () =>
  new AppException(
    HttpStatus.FORBIDDEN,
    'ROLE_NOT_ALLOWED',
    'Bu bo‘lim sizning rolingizga ochiq emas.',
  );

/** Maktab odamlari. Xodimlar va o‘quvchilar alohida huquq bilan ochiladi. */
@Controller('schools/:schoolId')
@UseGuards(SessionGuard, SchoolMemberGuard)
@Allow('STAFF_VIEW', 'STUDENTS_VIEW')
export class MembersController {
  constructor(
    private readonly memberships: MembershipsService,
    private readonly photos: PhotosService,
    private readonly presence: PresenceService,
    private readonly activity: ActivityService,
    private readonly enrollments: EnrollmentsService,
  ) {}

  @Get('members')
  @Header('Cache-Control', 'no-store')
  async list(
    @CurrentMembership() viewer: SchoolAccess,
    @Query() query: MemberListQueryDto,
  ): Promise<Page<MemberView & { present: boolean }>> {
    const { school, access } = viewer;
    if (!access.can(query.group === 'staff' ? 'STAFF_VIEW' : 'STUDENTS_VIEW'))
      throw denied();
    const page = await this.memberships.listMembers(school.id, access, query);
    const status = await this.presence.statusOf(
      school.id,
      page.items.map(({ id }) => id),
    );
    const items = await this.memberships.withEndable(
      school.id,
      page.items,
      viewer,
    );
    return {
      ...page,
      items: items.map((member) => ({
        ...member,
        present: status.get(member.id)?.present ?? false,
      })),
    };
  }

  /** Odamning maktabdagi profili: rollari va hozir maktabdami. Aloqa ma’lumotlari qaytmaydi. */
  @Get('members/:publicId')
  @Header('Cache-Control', 'no-store')
  async member(
    @CurrentUser() { personId }: UserDto,
    @CurrentMembership() viewer: SchoolAccess,
    @Param('publicId') publicId: string,
  ): Promise<
    MemberView & { presence: Presence | null; canSeeActivity: boolean }
  > {
    const { id: schoolId } = viewer.school;
    const member = await this.memberships.findMember(
      schoolId,
      publicId,
      viewer.access,
    );
    const roles = member.roles.map(({ roleCode }) => roleCode);
    const [[view], presence, canSeeActivity] = await Promise.all([
      this.memberships.withEndable(schoolId, [member], viewer),
      this.presence.ofMember(schoolId, member.id, roles),
      this.memberships.canSeeActivity(
        schoolId,
        { ...viewer, personId },
        member,
      ),
    ]);
    return { ...view, presence, canSeeActivity };
  }

  @Get('members/:publicId/activity')
  @Header('Cache-Control', 'no-store')
  async memberActivity(
    @CurrentUser() { personId }: UserDto,
    @CurrentMembership() viewer: SchoolAccess,
    @Param('publicId') publicId: string,
    @Query() query: ListQueryDto,
  ): Promise<Page<ActivityDto>> {
    const { id: schoolId } = viewer.school;
    const member = await this.memberships.findMember(
      schoolId,
      publicId,
      viewer.access,
    );
    if (
      !(await this.memberships.canSeeActivity(
        schoolId,
        { ...viewer, personId },
        member,
      ))
    )
      throw denied();
    return this.activity.listForSchool(schoolId, member.id, query);
  }

  /** Rol berishdan oldin tekshirish uchun: ism, rasm va shu maktabdagi rollar. */
  @Get('people/:publicId')
  @Header('Cache-Control', 'no-store')
  @Allow('STAFF_ASSIGN', 'STUDENTS_ADD')
  async person(
    @CurrentMembership() viewer: SchoolAccess,
    @Param('publicId') publicId: string,
  ): Promise<MemberView> {
    const { id: schoolId } = viewer.school;
    const person = await this.memberships.findPerson(schoolId, publicId);
    return (await this.memberships.withEndable(schoolId, [person], viewer))[0];
  }

  @Get('people/:publicId/photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  async photo(
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('publicId') publicId: string,
    @Res() response: Response,
  ): Promise<void> {
    const { id } =
      access.can('STAFF_ASSIGN') || access.can('STUDENTS_ADD')
        ? await this.memberships.findPerson(school.id, publicId)
        : await this.memberships.findMember(school.id, publicId, access);
    response.type('image/jpeg').send(await this.photos.read(id));
  }

  @Post('memberships')
  @Allow('STAFF_ASSIGN', 'STUDENTS_ADD')
  async assign(
    @CurrentUser() user: UserDto,
    @CurrentMembership() viewer: SchoolAccess,
    @Body() body: AssignRoleDto,
  ): Promise<MemberView> {
    const { id: schoolId } = viewer.school;
    const { member, opened, role } = await this.memberships.assign(
      schoolId,
      body,
      viewer,
    );
    if (opened) {
      await this.activity.record(user.personId, 'ROLE_ASSIGNED', {
        details: [role],
        subjectId: member.id,
        schoolId,
      });
    }
    return (await this.memberships.withEndable(schoolId, [member], viewer))[0];
  }

  @Delete('memberships/:id')
  @Allow('STAFF_ASSIGN', 'STUDENTS_ADD')
  async end(
    @CurrentUser() user: UserDto,
    @CurrentMembership() viewer: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; status: 'ENDED' }> {
    const { id: schoolId } = viewer.school;
    const { personId, roleCode, role, ended } = await this.memberships.end(
      schoolId,
      id,
      viewer,
    );
    // Takroriy so‘rovda ham: avvalgisi shu joyda uzilgan bo‘lsa, sinfdagi yozuv yopiladi.
    if (roleCode === 'STUDENT') {
      await this.enrollments.withdrawFormer(schoolId, personId);
    }
    if (ended) {
      await this.activity.record(user.personId, 'ROLE_ENDED', {
        details: [role],
        subjectId: personId,
        schoolId,
      });
    }
    return { id, status: 'ENDED' };
  }
}
