import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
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
  type Member,
  MembershipsService,
} from '../people/memberships.service.js';
import { PhotosService } from '../people/photos.service.js';
import { AllowRoles, SchoolMemberGuard } from './school-member.guard.js';

/** Maktab odamlari. Direktor ko‘radi, rolni faqat maktab administratori beradi va bekor qiladi. */
@Controller('schools/:schoolId')
@UseGuards(SessionGuard, SchoolMemberGuard)
@AllowRoles('SCHOOL_ADMIN')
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
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  async list(
    @Param('schoolId') schoolId: string,
    @Query() query: MemberListQueryDto,
  ): Promise<Page<Member & { present: boolean }>> {
    const page = await this.memberships.listMembers(schoolId, query);
    const status = await this.presence.statusOf(
      schoolId,
      page.items.map(({ id }) => id),
    );
    return {
      ...page,
      items: page.items.map((member) => ({
        ...member,
        present: status.get(member.id)?.present ?? false,
      })),
    };
  }

  /** Odamning maktabdagi profili: rollari va hozir maktabdami. Aloqa ma’lumotlari qaytmaydi. */
  @Get('members/:publicId')
  @Header('Cache-Control', 'no-store')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  async member(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
  ): Promise<Member & { presence: Presence | null }> {
    const member = await this.memberships.findMember(schoolId, publicId);
    const roles = member.roles.map(({ roleCode }) => roleCode);
    return {
      ...member,
      presence: await this.presence.ofMember(schoolId, member.id, roles),
    };
  }

  @Get('members/:publicId/activity')
  @Header('Cache-Control', 'no-store')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  async memberActivity(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
    @Query() query: ListQueryDto,
  ): Promise<Page<ActivityDto>> {
    const { id } = await this.memberships.findMember(schoolId, publicId);
    return this.activity.listForSchool(schoolId, id, query);
  }

  /** Rol berishdan oldin tekshirish uchun: ism, rasm va shu maktabdagi rollar. */
  @Get('people/:publicId')
  @Header('Cache-Control', 'no-store')
  person(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
  ): Promise<Member> {
    return this.memberships.findPerson(schoolId, publicId);
  }

  @Get('people/:publicId/photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  async photo(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
    @Res() response: Response,
  ): Promise<void> {
    const { id } = await this.memberships.findPerson(schoolId, publicId);
    response.type('image/jpeg').send(await this.photos.read(id));
  }

  @Post('memberships')
  async assign(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Body() { publicId, roleCode }: AssignRoleDto,
  ): Promise<Member> {
    const { member, opened } = await this.memberships.assign(
      schoolId,
      publicId,
      roleCode,
    );
    if (opened) {
      await this.activity.record(user.personId, 'ROLE_ASSIGNED', {
        details: [roleCode],
        subjectId: member.id,
        schoolId,
      });
    }
    return member;
  }

  @Delete('memberships/:id')
  async end(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; status: 'ENDED' }> {
    const { personId, roleCode, ended } = await this.memberships.end(
      schoolId,
      id,
    );
    // Takroriy so‘rovda ham: avvalgisi shu joyda uzilgan bo‘lsa, sinfdagi yozuv yopiladi.
    if (roleCode === 'STUDENT') {
      await this.enrollments.withdrawFormer(schoolId, personId);
    }
    if (ended) {
      await this.activity.record(user.personId, 'ROLE_ENDED', {
        details: [roleCode],
        subjectId: personId,
        schoolId,
      });
    }
    return { id, status: 'ENDED' };
  }
}
