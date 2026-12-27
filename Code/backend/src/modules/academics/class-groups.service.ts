import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { effective } from '../people/memberships.service.js';
import type { Access, Permission } from '../people/permissions.js';
import { AcademicYearsService } from './academic-years.service.js';
import type { ClassGroupDto } from './class-groups.dto.js';

export interface PersonRef {
  publicId: string;
  fullName: string;
}

export interface ClassGroupSummary {
  id: string;
  grade: number;
  /** Faqat harfi, to‘liq nomi `classLabel`. */
  name: string;
  capacity: number;
  studentCount: number;
  homeroom: (PersonRef & { membershipId: string }) | null;
}

/** So‘ragan odam nima qila olishi bilan. Tugmalar shunga qarab ko‘rinadi, himoya baribir serverda. */
export type ClassGroupView = ClassGroupSummary & {
  canManage: boolean;
  /** O‘quvchining profili va rasmi ochiqmi. */
  canOpenStudents: boolean;
};

export const toView = (
  group: ClassGroupSummary,
  access: Access,
): ClassGroupView => ({
  ...group,
  canManage: access.coversClass('CLASSES_MANAGE', group),
  canOpenStudents: access.coversClass('STUDENTS_VIEW', group),
});

const outOfScope = () =>
  new AppException(
    HttpStatus.FORBIDDEN,
    'GRADE_OUT_OF_SCOPE',
    'Bu sinf sizga biriktirilgan sinflar doirasida emas.',
  );

export interface Teacher extends PersonRef {
  membershipId: string;
}

export const classLabel = (group: { grade: number; name: string }): string =>
  `${group.grade}-${group.name}`;

const personRef = { select: { publicId: true, fullName: true } } as const;

const include = () =>
  ({
    gradeLevel: { select: { number: true } },
    homeroomMembership: { include: { person: personRef } },
    _count: { select: { enrollments: { where: { status: 'ACTIVE' } } } },
  }) satisfies Prisma.ClassGroupInclude;

type ClassGroupRow = Prisma.ClassGroupGetPayload<{
  include: ReturnType<typeof include>;
}>;

const toSummary = (
  { id, name, capacity, gradeLevel, homeroomMembership, _count }: ClassGroupRow,
  teaching: Set<string>,
): ClassGroupSummary => ({
  id,
  grade: gradeLevel.number,
  name,
  capacity,
  studentCount: _count.enrollments,
  homeroom:
    homeroomMembership && teaching.has(homeroomMembership.id)
      ? { membershipId: homeroomMembership.id, ...homeroomMembership.person }
      : null,
});

/** Joriy o‘quv yilining sinflari. O‘tgan yil sinflari bazada qoladi, bu yerda ko‘rinmaydi. */
@Injectable()
export class ClassGroupsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly years: AcademicYearsService,
  ) {}

  async list(schoolId: string, access: Access): Promise<ClassGroupView[]> {
    const { id: academicYearId } = await this.years.current();
    const groups = await this.prisma.classGroup.findMany({
      where: {
        schoolId,
        academicYearId,
        AND: access.classes('CLASSES_VIEW'),
      },
      include: include(),
      orderBy: [{ gradeLevel: { number: 'asc' } }, { name: 'asc' }],
    });
    return (await this.summarize(groups)).map((group) => toView(group, access));
  }

  /** Ruxsat doirasidagi sinf. Ko‘rinmaydigan sinf topilmagan hisoblanadi. */
  async open(
    schoolId: string,
    id: string,
    access: Access,
    permission: Permission = 'CLASSES_VIEW',
  ): Promise<ClassGroupView> {
    const group = await this.find(schoolId, id);
    if (!access.coversClass('CLASSES_VIEW', group))
      throw new NotFoundException();
    if (!access.coversClass(permission, group)) throw outOfScope();
    return toView(group, access);
  }

  /** Shu darajada sinf ochish yoki sinfni unga o‘tkazish mumkinmi. */
  assertGrade(grade: number, access: Access): void {
    if (!access.grades('CLASSES_MANAGE').includes(grade)) throw outOfScope();
  }

  async find(schoolId: string, id: string): Promise<ClassGroupSummary> {
    const { id: academicYearId } = await this.years.current();
    const group = await this.prisma.classGroup.findUnique({
      where: { id, schoolId, academicYearId },
      include: include(),
    });
    if (!group) throw new NotFoundException();
    return (await this.summarize([group]))[0];
  }

  /** Sinf rahbari bo‘la oladiganlar: maktabning amaldagi o‘qituvchilari. */
  async teachers(schoolId: string): Promise<Teacher[]> {
    const memberships = await this.prisma.schoolMembership.findMany({
      where: { schoolId, roleCode: 'TEACHER', ...effective() },
      include: { person: personRef },
      orderBy: [{ person: { fullName: 'asc' } }, { id: 'asc' }],
    });
    return memberships.map(({ id, person }) => ({
      membershipId: id,
      ...person,
    }));
  }

  async create(
    schoolId: string,
    dto: ClassGroupDto,
  ): Promise<ClassGroupSummary> {
    const { id: academicYearId } = await this.years.current();
    const data = await this.toData(schoolId, dto);
    const { id } = await this.unique(() =>
      this.prisma.classGroup.create({
        data: { ...data, schoolId, academicYearId },
      }),
    );
    return this.find(schoolId, id);
  }

  async update(
    schoolId: string,
    id: string,
    dto: ClassGroupDto,
  ): Promise<ClassGroupSummary> {
    await this.find(schoolId, id);
    const data = await this.toData(schoolId, dto);
    await this.unique(() =>
      this.prisma.classGroup.update({ where: { id, schoolId }, data }),
    );
    return this.find(schoolId, id);
  }

  /** Faqat xato ochilgan sinf: birorta o‘quvchi bo‘lgan sinf tarix uchun qoladi. */
  async remove(schoolId: string, id: string): Promise<ClassGroupSummary> {
    const group = await this.find(schoolId, id);
    const { count } = await this.prisma.classGroup.deleteMany({
      where: { id, schoolId, enrollments: { none: {} } },
    });
    if (count === 0) {
      throw new AppException(
        HttpStatus.CONFLICT,
        'CLASS_HAS_HISTORY',
        'Bu sinfda o‘quvchi o‘qigan, uni o‘chirib bo‘lmaydi.',
      );
    }
    return group;
  }

  private async summarize(
    groups: ClassGroupRow[],
  ): Promise<ClassGroupSummary[]> {
    const ids = groups.flatMap((group) => group.homeroomMembershipId ?? []);
    const teaching = await this.prisma.schoolMembership.findMany({
      where: { id: { in: ids }, ...effective() },
      select: { id: true },
    });
    const active = new Set(teaching.map(({ id }) => id));
    return groups.map((group) => toSummary(group, active));
  }

  private async toData(schoolId: string, dto: ClassGroupDto) {
    const { grade, name, capacity, homeroomMembershipId } = dto;
    if (homeroomMembershipId) {
      const teacher = await this.prisma.schoolMembership.findFirst({
        where: {
          id: homeroomMembershipId,
          schoolId,
          roleCode: 'TEACHER',
          ...effective(),
        },
      });
      if (!teacher) {
        const message = 'Bu odam hozir maktabda o‘qituvchi emas.';
        throw new AppException(HttpStatus.CONFLICT, 'NOT_A_TEACHER', message, {
          homeroomMembershipId: [message],
        });
      }
    }
    const { id: gradeLevelId } = await this.prisma.gradeLevel.findUniqueOrThrow(
      { where: { number: grade } },
    );
    return { gradeLevelId, name, capacity, homeroomMembershipId };
  }

  private async unique<T>(save: () => Promise<T>): Promise<T> {
    try {
      return await save();
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== 'P2002'
      )
        throw error;
      const message = 'Bu o‘quv yilida shunday sinf bor.';
      throw new AppException(HttpStatus.CONFLICT, 'CLASS_EXISTS', message, {
        name: [message],
      });
    }
  }
}
