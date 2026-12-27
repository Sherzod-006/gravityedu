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
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Page } from '../../common/pagination/pagination.js';
import { ActivityService } from '../activity/activity.service.js';
import type { UserDto } from '../auth/auth.dto.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import type { SchoolRoles } from '../people/memberships.service.js';
import { LEADER_ROLES, type RoleCode, STAFF_ROLES } from '../people/roles.js';
import {
  AllowRoles,
  CurrentMembership,
  SchoolMemberGuard,
} from '../schools/school-member.guard.js';
import { AcademicYearsService } from './academic-years.service.js';
import {
  CandidatesQueryDto,
  ClassGroupDto,
  EnrollDto,
} from './class-groups.dto.js';
import {
  classLabel,
  ClassGroupsService,
  type ClassGroupSummary,
  type Teacher,
} from './class-groups.service.js';
import {
  type Candidate,
  type ClassStudent,
  EnrollmentsService,
} from './enrollments.service.js';

type ClassGroupDetail = ClassGroupSummary & { students: ClassStudent[] };

/** Rasmni faqat administrator va direktor ocha oladi (members.controller.ts, photo), boshqaga manzil berilmaydi. */
const withPhotos = <T extends { photoUrl: string | null }>(
  roles: readonly RoleCode[],
  people: T[],
): T[] =>
  roles.some((role) => role === 'SCHOOL_ADMIN' || role === 'DIRECTOR')
    ? people
    : people.map((person) => ({ ...person, photoUrl: null }));

/** Sinflar. Hamma xodim ko‘radi, faqat rahbarlar ochadi, o‘zgartiradi va o‘quvchi biriktiradi. */
@Controller('schools/:schoolId/class-groups')
@UseGuards(SessionGuard, SchoolMemberGuard)
@AllowRoles(...LEADER_ROLES)
export class ClassGroupsController {
  constructor(
    private readonly years: AcademicYearsService,
    private readonly groups: ClassGroupsService,
    private readonly enrollments: EnrollmentsService,
    private readonly activity: ActivityService,
  ) {}

  /** Bitta maktabda sinf kam, shuning uchun sahifalanmaydi. */
  @Get()
  @Header('Cache-Control', 'no-store')
  @AllowRoles(...STAFF_ROLES)
  async list(@Param('schoolId') schoolId: string): Promise<{
    academicYear: string;
    unassignedCount: number;
    items: ClassGroupSummary[];
    nextCursor: null;
  }> {
    const { name: academicYear } = await this.years.current();
    const [items, unassignedCount] = await Promise.all([
      this.groups.list(schoolId),
      this.enrollments.unassignedCount(schoolId),
    ]);
    return { academicYear, unassignedCount, items, nextCursor: null };
  }

  @Get('teachers')
  @Header('Cache-Control', 'no-store')
  async teachers(
    @Param('schoolId') schoolId: string,
  ): Promise<{ items: Teacher[]; nextCursor: null }> {
    return { items: await this.groups.teachers(schoolId), nextCursor: null };
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @AllowRoles(...STAFF_ROLES)
  async one(
    @CurrentMembership() { school, roles }: SchoolRoles,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ClassGroupDetail> {
    const group = await this.groups.find(school.id, id);
    const students = await this.enrollments.students(school.id, id);
    return { ...group, students: withPhotos(roles, students) };
  }

  @Post()
  async create(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Body() body: ClassGroupDto,
  ): Promise<ClassGroupSummary> {
    const group = await this.groups.create(schoolId, body);
    await this.record(user, 'CLASS_CREATED', schoolId, group);
    return group;
  }

  @Put(':id')
  async update(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ClassGroupDto,
  ): Promise<ClassGroupSummary> {
    const group = await this.groups.update(schoolId, id, body);
    await this.record(user, 'CLASS_CHANGED', schoolId, group);
    return group;
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string }> {
    const group = await this.groups.remove(schoolId, id);
    await this.record(user, 'CLASS_DELETED', schoolId, group);
    return { id };
  }

  @Get(':id/candidates')
  @Header('Cache-Control', 'no-store')
  async candidates(
    @CurrentMembership() { school, roles }: SchoolRoles,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: CandidatesQueryDto,
  ): Promise<Page<Candidate>> {
    await this.groups.find(school.id, id);
    const page = await this.enrollments.candidates(school.id, id, query);
    return { ...page, items: withPhotos(roles, page.items) };
  }

  @Post(':id/enrollments')
  @HttpCode(200)
  async enroll(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { studentIds, overCapacity }: EnrollDto,
  ): Promise<ClassGroupSummary & { addedCount: number }> {
    const added = await this.enrollments.enroll(
      schoolId,
      id,
      studentIds,
      overCapacity,
    );
    const group = await this.groups.find(schoolId, id);
    for (const studentId of added) {
      await this.record(user, 'STUDENT_ENROLLED', schoolId, group, studentId);
    }
    return { ...group, addedCount: added.length };
  }

  @Delete(':id/enrollments/:enrollmentId')
  async withdraw(
    @CurrentUser() user: UserDto,
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
  ): Promise<{ id: string; status: 'WITHDRAWN' }> {
    const group = await this.groups.find(schoolId, id);
    const { studentId, ended } = await this.enrollments.withdraw(
      schoolId,
      id,
      enrollmentId,
    );
    if (ended) {
      await this.record(user, 'STUDENT_WITHDRAWN', schoolId, group, studentId);
    }
    return { id: enrollmentId, status: 'WITHDRAWN' };
  }

  private record(
    { personId }: UserDto,
    action: Parameters<ActivityService['record']>[1],
    schoolId: string,
    group: ClassGroupSummary,
    subjectId?: string,
  ): Promise<void> {
    return this.activity.record(personId, action, {
      details: [classLabel(group)],
      subjectId,
      schoolId,
    });
  }
}
