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
import type { SchoolAccess } from '../people/memberships.service.js';
import type { Access } from '../people/permissions.js';
import {
  Allow,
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
  type ClassGroupView,
  type Teacher,
  toView,
} from './class-groups.service.js';
import {
  type Candidate,
  type ClassStudent,
  EnrollmentsService,
} from './enrollments.service.js';

/** Sinflar. Ko‘rish va boshqarish alohida huquq, ikkalasi ham rolning sinflar doirasida. */
@Controller('schools/:schoolId/class-groups')
@UseGuards(SessionGuard, SchoolMemberGuard)
@Allow('CLASSES_MANAGE')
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
  @Allow('CLASSES_VIEW')
  async list(@CurrentMembership() { school, access }: SchoolAccess): Promise<{
    academicYear: string;
    unassignedCount: number;
    /** Yangi sinf ochish mumkin bo‘lgan darajalar. */
    manageableGrades: number[];
    items: ClassGroupView[];
    nextCursor: null;
  }> {
    const { name: academicYear } = await this.years.current();
    const [items, unassignedCount] = await Promise.all([
      this.groups.list(school.id, access),
      this.enrollments.unassignedCount(school.id),
    ]);
    return {
      academicYear,
      unassignedCount,
      manageableGrades: access.grades('CLASSES_MANAGE'),
      items,
      nextCursor: null,
    };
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
  @Allow('CLASSES_VIEW')
  async one(
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<
    ClassGroupView & { manageableGrades: number[]; students: ClassStudent[] }
  > {
    const group = await this.groups.open(school.id, id, access);
    const students = await this.enrollments.students(school.id, id);
    return {
      ...group,
      manageableGrades: access.grades('CLASSES_MANAGE'),
      students: group.canOpenStudents
        ? students
        : students.map((student) => ({ ...student, photoUrl: null })),
    };
  }

  @Post()
  async create(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Body() body: ClassGroupDto,
  ): Promise<ClassGroupView> {
    this.groups.assertGrade(body.grade, access);
    const group = await this.groups.create(school.id, body);
    await this.record(user, 'CLASS_CREATED', school.id, group);
    return toView(group, access);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ClassGroupDto,
  ): Promise<ClassGroupView> {
    const { grade } = await this.manage(school.id, id, access);
    if (body.grade !== grade) this.groups.assertGrade(body.grade, access);
    const group = await this.groups.update(school.id, id, body);
    await this.record(user, 'CLASS_CHANGED', school.id, group);
    return toView(group, access);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string }> {
    await this.manage(school.id, id, access);
    const group = await this.groups.remove(school.id, id);
    await this.record(user, 'CLASS_DELETED', school.id, group);
    return { id };
  }

  @Get(':id/candidates')
  @Header('Cache-Control', 'no-store')
  async candidates(
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: CandidatesQueryDto,
  ): Promise<Page<Candidate>> {
    await this.manage(school.id, id, access);
    return this.enrollments.candidates(school.id, id, access, query);
  }

  @Post(':id/enrollments')
  @HttpCode(200)
  async enroll(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { studentIds, overCapacity }: EnrollDto,
  ): Promise<ClassGroupView & { addedCount: number }> {
    await this.manage(school.id, id, access);
    const added = await this.enrollments.enroll(
      school.id,
      id,
      studentIds,
      access,
      overCapacity,
    );
    const group = await this.groups.find(school.id, id);
    for (const studentId of added) {
      await this.record(user, 'STUDENT_ENROLLED', school.id, group, studentId);
    }
    return { ...toView(group, access), addedCount: added.length };
  }

  @Delete(':id/enrollments/:enrollmentId')
  async withdraw(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
  ): Promise<{ id: string; status: 'WITHDRAWN' }> {
    const group = await this.manage(school.id, id, access);
    const { studentId, ended } = await this.enrollments.withdraw(
      school.id,
      id,
      enrollmentId,
    );
    if (ended) {
      await this.record(user, 'STUDENT_WITHDRAWN', school.id, group, studentId);
    }
    return { id: enrollmentId, status: 'WITHDRAWN' };
  }

  private manage(schoolId: string, id: string, access: Access) {
    return this.groups.open(schoolId, id, access, 'CLASSES_MANAGE');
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
