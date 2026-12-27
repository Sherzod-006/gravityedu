import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { AppException } from '../../common/errors/app.exception.js';
import {
  type Page,
  pageArgs,
  toPage,
} from '../../common/pagination/pagination.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { effective } from '../people/memberships.service.js';
import type { Access } from '../people/permissions.js';
import { memberPhotoUrl } from '../people/photos.service.js';
import { AcademicYearsService } from './academic-years.service.js';
import type { CandidatesQueryDto } from './class-groups.dto.js';
import { classLabel, ClassGroupsService } from './class-groups.service.js';

export interface ClassStudent {
  id: string;
  publicId: string;
  fullName: string;
  photoUrl: string | null;
  startsOn: string;
}

export interface Candidate {
  id: string;
  publicId: string;
  fullName: string;
  photoUrl: string | null;
  /** Hozirgi sinfi. `null` — hali biriktirilmagan. */
  className: string | null;
}

const photo = { select: { updatedAt: true } } as const;

type ClassRow = Prisma.ClassGroupGetPayload<{ include: { gradeLevel: true } }>;

/** Rasm manzili faqat ocha oladigan odamga beriladi (members.controller.ts, photo). */
const canSeePhoto = (access: Access, group?: ClassRow) =>
  access.canAll('STUDENTS_VIEW') ||
  (group !== undefined &&
    access.coversClass('STUDENTS_VIEW', {
      id: group.id,
      grade: group.gradeLevel.number,
    }));

const studentOf = (schoolId: string): Prisma.PersonWhereInput => ({
  memberships: { some: { schoolId, roleCode: 'STUDENT', ...effective() } },
});

/** O‘quvchining sinfdagi davrlari. Har o‘zgarish yangi yozuv ochadi, eskisi tarixda qoladi. */
@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly years: AcademicYearsService,
    private readonly groups: ClassGroupsService,
  ) {}

  /** Sinf ro‘yxati, ism bo‘yicha. `id` — biriktirish yozuvi. */
  async students(
    schoolId: string,
    classGroupId: string,
  ): Promise<ClassStudent[]> {
    const rows = await this.prisma.studentEnrollment.findMany({
      where: { schoolId, classGroupId, status: 'ACTIVE' },
      include: { student: { include: { photo } } },
      orderBy: [{ student: { fullName: 'asc' } }, { id: 'asc' }],
    });
    return rows.map(({ id, startsOn, student: { publicId, ...student } }) => ({
      id,
      publicId,
      fullName: student.fullName,
      photoUrl: memberPhotoUrl(schoolId, publicId, student.photo),
      startsOn: startsOn.toISOString().slice(0, 10),
    }));
  }

  /** Bu yil hali sinfi yo‘q o‘quvchilar soni. */
  async unassignedCount(schoolId: string): Promise<number> {
    const { id: academicYearId } = await this.years.current();
    return this.prisma.person.count({
      where: {
        ...studentOf(schoolId),
        enrollments: { none: { schoolId, academicYearId, status: 'ACTIVE' } },
      },
    });
  }

  /**
   * Qidiruvsiz faqat sinfi yo‘qlar, qidiruvda boshqa sinfdagilar ham: ularni ko‘chirish mumkin.
   * Birovning doirasidagi sinfdan ko‘chirib bo‘lmaydi, shuning uchun u yerdagilar ko‘rinmaydi.
   */
  async candidates(
    schoolId: string,
    classGroupId: string,
    access: Access,
    { search, limit, cursor }: CandidatesQueryDto,
  ): Promise<Page<Candidate>> {
    const { id: academicYearId } = await this.years.current();
    const active = { schoolId, academicYearId, status: 'ACTIVE' as const };
    const people = await this.prisma.person.findMany({
      where: {
        ...studentOf(schoolId),
        ...(search
          ? {
              enrollments: {
                none: {
                  ...active,
                  OR: [
                    { classGroupId },
                    { classGroup: access.classesOutside('CLASSES_MANAGE') },
                  ],
                },
              },
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                // ID ekranda ikkiga bo‘lib ko‘rsatiladi: "4827 1935".
                { publicId: { startsWith: search.replace(/\s/g, '') } },
              ],
            }
          : { enrollments: { none: active } }),
      },
      include: {
        photo,
        enrollments: {
          where: active,
          include: {
            classGroup: { include: { gradeLevel: true } },
          },
        },
      },
      orderBy: [{ fullName: 'asc' }, { id: 'asc' }],
      ...pageArgs({ limit, cursor }),
    });
    const page = toPage(people, limit);
    return {
      ...page,
      items: page.items.map(({ enrollments: [current], ...person }) => ({
        id: person.id,
        publicId: person.publicId,
        fullName: person.fullName,
        photoUrl: canSeePhoto(access, current?.classGroup)
          ? memberPhotoUrl(schoolId, person.publicId, person.photo)
          : null,
        className: current
          ? classLabel({
              grade: current.classGroup.gradeLevel.number,
              name: current.classGroup.name,
            })
          : null,
      })),
    };
  }

  /**
   * O‘quvchilarni bugundan sinfga biriktiradi, boshqa sinfdagini ko‘chiradi. Hammasi yoki hech biri.
   * Sinfda borlari o‘zgarmaydi: takroriy so‘rov yangi yozuv ochmaydi. Qo‘shilganlar qaytadi.
   */
  async enroll(
    schoolId: string,
    classGroupId: string,
    studentIds: string[],
    access: Access,
    overCapacity = false,
  ): Promise<string[]> {
    await this.groups.find(schoolId, classGroupId);
    return this.prisma.$transaction(async (tx) => {
      // Parallel so‘rovlar bo‘sh o‘rinni ikki marta sanamasin.
      await tx.$queryRaw`SELECT 1 FROM "ClassGroup" WHERE "id" = ${classGroupId}::uuid FOR UPDATE`;
      const { capacity, academicYearId, enrollments } =
        await tx.classGroup.findUniqueOrThrow({
          where: { id: classGroupId },
          include: { enrollments: { where: { status: 'ACTIVE' } } },
        });
      const present = new Set(enrollments.map(({ studentId }) => studentId));
      const added = studentIds.filter((id) => !present.has(id));
      if (added.length === 0) return [];

      const students = await tx.person.count({
        where: { id: { in: added }, ...studentOf(schoolId) },
      });
      if (students !== added.length) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'NOT_SCHOOL_STUDENT',
          'Tanlanganlar orasida bu maktabning o‘quvchisi bo‘lmagan odam bor.',
        );
      }
      if (present.size + added.length > capacity && !overCapacity) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'CLASS_FULL',
          'Sinfda buncha bo‘sh o‘rin yo‘q.',
        );
      }
      const foreign = await tx.studentEnrollment.count({
        where: {
          studentId: { in: added },
          schoolId,
          academicYearId,
          status: 'ACTIVE',
          classGroup: access.classesOutside('CLASSES_MANAGE'),
        },
      });
      if (foreign > 0) {
        throw new AppException(
          HttpStatus.FORBIDDEN,
          'STUDENT_OUT_OF_SCOPE',
          'Tanlanganlar orasida boshqa rahbar sinfidagi o‘quvchi bor.',
        );
      }
      const day = today();
      await tx.studentEnrollment.updateMany({
        where: {
          studentId: { in: added },
          schoolId,
          academicYearId,
          status: 'ACTIVE',
        },
        data: { status: 'TRANSFERRED', endsOn: day },
      });
      await tx.studentEnrollment.createMany({
        data: added.map((studentId) => ({
          studentId,
          schoolId,
          academicYearId,
          classGroupId,
          startsOn: day,
          status: 'ACTIVE' as const,
        })),
      });
      return added;
    });
  }

  /** Sinfdan chiqaradi, o‘quvchi maktabda qoladi. Takroriy so‘rov hech narsani o‘zgartirmaydi. */
  async withdraw(
    schoolId: string,
    classGroupId: string,
    id: string,
  ): Promise<{ studentId: string; ended: boolean }> {
    await this.groups.find(schoolId, classGroupId);
    const enrollment = await this.prisma.studentEnrollment.findUnique({
      where: { id, schoolId, classGroupId },
    });
    if (!enrollment) throw new NotFoundException();
    const { count } = await this.prisma.studentEnrollment.updateMany({
      where: { id, status: 'ACTIVE' },
      data: { status: 'WITHDRAWN', endsOn: today() },
    });
    return { studentId: enrollment.studentId, ended: count > 0 };
  }

  /** O‘quvchi roli tugagach chaqiriladi: maktabdan ketgan o‘quvchi sinf ro‘yxatida qolmaydi. */
  async withdrawFormer(schoolId: string, studentId: string): Promise<void> {
    await this.prisma.studentEnrollment.updateMany({
      where: {
        schoolId,
        studentId,
        status: 'ACTIVE',
        student: { NOT: studentOf(schoolId) },
      },
      data: { status: 'WITHDRAWN', endsOn: today() },
    });
  }
}
