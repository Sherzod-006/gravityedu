import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { memberPhotoUrl } from '../people/photos.service.js';
import { STAFF_ROLES } from '../people/roles.js';

const MONTHS = 12;
const TOP = 6;

/** Oy oxiridagi (joriy oyda bugungi) odamlar soni. `staff` ichida o‘qituvchilar ham bor. */
export interface MonthCounts {
  month: string;
  students: number;
  teachers: number;
  staff: number;
  parents: number;
}

export interface SchoolStatistics {
  totals: Omit<MonthCounts, 'month'>;
  /** Shu oyda shu guruhga birinchi marta qo‘shilganlar. */
  joinedThisMonth: Omit<MonthCounts, 'month'>;
  /** Bitta o‘qituvchiga to‘g‘ri keladigan o‘quvchilar, o‘qituvchi bo‘lmasa `null`. */
  studentsPerTeacher: string | null;
  trend: MonthCounts[];
  roleChanges: { month: string; opened: number; ended: number }[];
  /** Guruhlar kesishmaydi: bir nechta roli bor odam bir marta sanaladi. */
  composition: Omit<MonthCounts, 'month' | 'staff'> & { otherStaff: number };
  studentAges: { band: string; count: number }[];
  regions: { region: string; count: number }[];
  /** Yoshi yoki viloyatini kiritmaganlar. */
  unknown: { studentAges: number; regions: number };
  longestServing: {
    publicId: string;
    fullName: string;
    photoUrl: string | null;
    startsOn: string;
    days: number;
  }[];
}

/** Davomat va bahoga bog‘liq ko‘rsatkichlar o‘z moduli bilan qo‘shiladi. */
@Injectable()
export class StatisticsService {
  constructor(private readonly prisma: PrismaService) {}

  async forSchool(schoolId: string): Promise<SchoolStatistics> {
    const day = Prisma.sql`${today().toISOString().slice(0, 10)}::date`;
    const school = Prisma.sql`m."schoolId" = ${schoolId}::uuid`;
    const staff = Prisma.sql`m."roleCode" IN (${Prisma.join(STAFF_ROLES)})`;
    // `date` kuni amal qilgan a’zolik. Bekor qilingan rol o‘sha kunning o‘zidan sanalmaydi.
    const activeOn = (date: Prisma.Sql) => Prisma.sql`
      m."startsOn" <= ${date} AND (
        (m."status" = 'ACTIVE' AND (m."endsOn" IS NULL OR m."endsOn" >= ${date}))
        OR (m."status" = 'ENDED' AND m."endsOn" > ${date})
      )`;
    const months = Prisma.sql`
      SELECT start::date AS start, LEAST((start + interval '1 month - 1 day')::date, ${day}) AS last
      FROM generate_series(
        date_trunc('month', ${day}::timestamp) - make_interval(months => ${MONTHS - 1}::int),
        ${day}::timestamp, interval '1 month') AS start`;
    const groups = Prisma.sql`
      count(DISTINCT m."personId") FILTER (WHERE m."roleCode" = 'STUDENT')::int AS students,
      count(DISTINCT m."personId") FILTER (WHERE m."roleCode" = 'TEACHER')::int AS teachers,
      count(DISTINCT m."personId") FILTER (WHERE ${staff})::int AS staff,
      count(DISTINCT m."personId") FILTER (WHERE m."roleCode" = 'PARENT')::int AS parents`;
    const members = Prisma.sql`
      SELECT p.*, bool_or(m."roleCode" = 'STUDENT') AS student,
        bool_or(m."roleCode" = 'TEACHER') AS teacher, bool_or(${staff}) AS staff
      FROM "SchoolMembership" m JOIN "Person" p ON p."id" = m."personId"
      WHERE ${school} AND ${activeOn(day)} GROUP BY p."id"`;

    const [
      trend,
      [joined],
      roleChanges,
      [composition],
      studentAges,
      regions,
      longestServing,
    ] = await Promise.all([
      this.prisma.$queryRaw<MonthCounts[]>`
        SELECT to_char(months.start, 'YYYY-MM') AS month, ${groups}
        FROM (${months}) months
        LEFT JOIN "SchoolMembership" m ON ${school} AND ${activeOn(Prisma.sql`months.last`)}
        GROUP BY months.start ORDER BY months.start`,
      this.prisma.$queryRaw<Omit<MonthCounts, 'month'>[]>`
        SELECT ${groups} FROM "SchoolMembership" m
        WHERE ${school} AND ${activeOn(day)}
          AND m."startsOn" >= date_trunc('month', ${day}::timestamp)::date
          AND NOT EXISTS (
            SELECT 1 FROM "SchoolMembership" earlier
            WHERE earlier."personId" = m."personId" AND earlier."schoolId" = m."schoolId"
              AND earlier."roleCode" = m."roleCode" AND earlier."startsOn" < date_trunc('month', ${day}::timestamp)::date)`,
      this.prisma.$queryRaw<SchoolStatistics['roleChanges']>`
        SELECT to_char(months.start, 'YYYY-MM') AS month,
          count(m."id") FILTER (WHERE m."startsOn" BETWEEN months.start AND months.last)::int AS opened,
          count(m."id") FILTER (WHERE m."endsOn" BETWEEN months.start AND months.last
            AND (m."status" = 'ENDED' OR m."endsOn" < ${day}))::int AS ended
        FROM (${months}) months
        LEFT JOIN "SchoolMembership" m ON ${school} AND m."status" <> 'PENDING'
        GROUP BY months.start ORDER BY months.start`,
      this.prisma.$queryRaw<SchoolStatistics['composition'][]>`
        SELECT count(*) FILTER (WHERE teacher)::int AS teachers,
          count(*) FILTER (WHERE staff AND NOT teacher)::int AS "otherStaff",
          count(*) FILTER (WHERE student AND NOT staff)::int AS students,
          count(*) FILTER (WHERE NOT student AND NOT staff)::int AS parents
        FROM (${members}) members`,
      this.prisma.$queryRaw<{ band: string | null; count: number }[]>`
        SELECT band, count(*)::int AS count FROM (
          SELECT CASE
            WHEN years IS NULL THEN NULL WHEN years < 7 THEN '0-6' WHEN years < 11 THEN '7-10'
            WHEN years < 15 THEN '11-14' WHEN years < 19 THEN '15-18' ELSE '19+' END AS band
          FROM (SELECT date_part('year', age(${day}, "birthDate")) AS years FROM (${members}) members WHERE student) ages
        ) bands GROUP BY band`,
      this.prisma.$queryRaw<{ region: string | null; count: number }[]>`
        SELECT "region", count(*)::int AS count FROM (${members}) members
        GROUP BY "region" ORDER BY count DESC, "region"`,
      this.prisma.$queryRaw<
        (Omit<SchoolStatistics['longestServing'][number], 'photoUrl'> & {
          updatedAt: Date | null;
        })[]
      >`
        SELECT p."publicId", p."fullName", photo."updatedAt",
          to_char(min(m."startsOn"), 'YYYY-MM-DD') AS "startsOn", (${day} - min(m."startsOn"))::int AS days
        FROM "SchoolMembership" m JOIN "Person" p ON p."id" = m."personId"
        LEFT JOIN "PersonPhoto" photo ON photo."personId" = p."id"
        WHERE ${school} AND ${staff} AND ${activeOn(day)}
        GROUP BY p."id", photo."updatedAt" ORDER BY min(m."startsOn"), p."fullName", p."id" LIMIT ${TOP}`,
    ]);

    const { month: _, ...totals } = trend.at(-1) as MonthCounts;
    const countOf = (rows: { count: number }[], row = rows[0]) =>
      row?.count ?? 0;
    return {
      totals,
      joinedThisMonth: joined,
      studentsPerTeacher: totals.teachers
        ? new Prisma.Decimal(totals.students).div(totals.teachers).toFixed(1)
        : null,
      trend,
      roleChanges,
      composition,
      studentAges: ['0-6', '7-10', '11-14', '15-18', '19+'].map((band) => ({
        band,
        count: countOf(studentAges.filter((row) => row.band === band)),
      })),
      regions: regions
        .filter((row): row is { region: string; count: number } => !!row.region)
        .slice(0, TOP),
      unknown: {
        studentAges: countOf(studentAges.filter((row) => row.band === null)),
        regions: countOf(regions.filter((row) => row.region === null)),
      },
      longestServing: longestServing.map(({ updatedAt, ...person }) => ({
        ...person,
        photoUrl: memberPhotoUrl(
          schoolId,
          person.publicId,
          updatedAt && { updatedAt },
        ),
      })),
    };
  }
}
