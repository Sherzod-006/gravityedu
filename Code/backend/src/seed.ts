/**
 * Mahalliy sinov ma’lumoti: bitta maktab va ixtiyoriy ravishda unga a’zolik.
 * npm run db:seed -- email@example.com [ROL]
 * npm run db:seed -- --demo        # diagrammalar uchun o‘ylab topilgan odamlar
 * npm run db:seed -- --clear-demo  # ularni o‘chirish
 */
import { NestFactory } from '@nestjs/core';
import { today } from './common/calendar.js';
import { AppModule } from './app.module.js';
import { MembershipsService } from './modules/people/memberships.service.js';
import { REGIONS } from './modules/people/regions.js';
import { SYSTEM_ROLES, type SystemRoleCode } from './modules/people/roles.js';
import { SchoolRolesService } from './modules/people/school-roles.service.js';
import { PrismaService } from './prisma/prisma.service.js';

const SCHOOL_ID = '5c400100-0000-4000-8000-000000000001';

// Sinov odamlari shu ID lar bilan yaratiladi va faqat shu ID lar bo‘yicha o‘chiriladi.
const demoId = (index: number) =>
  `5c400200-0000-4000-8000-${String(index).padStart(12, '0')}`;
const DEMO_GROUPS: [SystemRoleCode, string, number][] = [
  ['STUDENT', 'O‘quvchi', 120],
  ['PARENT', 'Ota-ona', 60],
  ['TEACHER', 'O‘qituvchi', 14],
  ['ACADEMIC_MANAGER', 'Mudir', 1],
  ['ACCOUNTANT', 'Hisobchi', 1],
  ['ADMISSION_OFFICER', 'Qabul', 1],
];

const daysAgo = (days: number) =>
  new Date(today().getTime() - days * 86_400_000);

/** Tasodifsiz: har safar bir xil odamlar chiqadi. */
const demoPeople = () =>
  DEMO_GROUPS.flatMap(([roleCode, name, count]) =>
    Array.from({ length: count }, (_, i) => ({ roleCode, name, i })),
  ).map(({ roleCode, name, i }, index) => {
    const spread = (index * 7919) % 1000;
    const student = roleCode === 'STUDENT';
    const joined =
      student || roleCode === 'PARENT'
        ? (spread * 420) / 1000
        : 30 + spread * 2;
    const left = index % 13 === 0 && joined > 60;
    return {
      person: {
        id: demoId(index),
        fullName: `Sinov ${name} ${i + 1}`,
        birthDate:
          index % 9 === 0
            ? null
            : daysAgo(
                Math.round(
                  (student ? 6.5 + (spread % 110) / 10 : 27 + (spread % 30)) *
                    365.25,
                ),
              ),
        region:
          index % 11 === 0
            ? null
            : REGIONS[Math.floor((spread / 1000) ** 2 * 7)],
      },
      membership: {
        personId: demoId(index),
        schoolId: SCHOOL_ID,
        roleCode,
        startsOn: daysAgo(Math.round(joined)),
        endsOn: left ? daysAgo(Math.round(joined / 3)) : null,
        status: left ? ('ENDED' as const) : ('ACTIVE' as const),
      },
    };
  });

const [email, role = 'SCHOOL_ADMIN'] = process.argv.slice(2);
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error'],
});
try {
  const { hostname } = new URL(process.env.DATABASE_URL ?? '');
  if (!['localhost', '127.0.0.1'].includes(hostname)) {
    throw new Error('Sinov ma’lumoti faqat mahalliy bazaga yoziladi.');
  }
  const demo = email === '--demo' || email === '--clear-demo';
  if (!SYSTEM_ROLES.includes(role as SystemRoleCode)) {
    throw new Error(`Rol noto‘g‘ri. Mumkin: ${SYSTEM_ROLES.join(', ')}`);
  }
  const prisma = app.get(PrismaService);
  const school = await prisma.school.upsert({
    where: { id: SCHOOL_ID },
    update: {},
    create: {
      id: SCHOOL_ID,
      name: 'Namuna maktabi',
      region: 'Toshkent',
      address: 'Namuna ko‘chasi, 1',
      status: 'ACTIVE',
    },
  });
  console.log(`Maktab: ${school.name}, /school/${school.id}`);

  if (demo) {
    const roles = app.get(SchoolRolesService);
    const roleIds = new Map<SystemRoleCode, string>();
    for (const [code] of DEMO_GROUPS)
      roleIds.set(code, await roles.idOf(school.id, code));
    const people = demoPeople();
    const ids = people.map(({ person }) => person.id);
    await prisma.$transaction(async (tx) => {
      await tx.activityEvent.deleteMany({
        where: { OR: [{ personId: { in: ids } }, { subjectId: { in: ids } }] },
      });
      await tx.guardianLink.deleteMany({
        where: {
          OR: [{ guardianId: { in: ids } }, { studentId: { in: ids } }],
        },
      });
      await tx.gatePassage.deleteMany({ where: { personId: { in: ids } } });
      await tx.studentEnrollment.deleteMany({
        where: { studentId: { in: ids } },
      });
      await tx.schoolMembership.deleteMany({
        where: { personId: { in: ids } },
      });
      await tx.person.deleteMany({ where: { id: { in: ids } } });
      if (email === '--clear-demo') return;
      await tx.person.createMany({ data: people.map(({ person }) => person) });
      await tx.schoolMembership.createMany({
        data: people.map(({ membership }) => ({
          ...membership,
          roleId: roleIds.get(membership.roleCode) as string,
        })),
      });
      // Bugun kelganlar. Ertaga hamma yana "maktabda emas" bo‘ladi.
      const arrived = people.filter(
        ({ membership }, index) =>
          membership.roleCode !== 'PARENT' &&
          membership.status === 'ACTIVE' &&
          index % 5 !== 0,
      );
      await tx.gatePassage.createMany({
        data: arrived.map(({ person }) => ({
          personId: person.id,
          schoolId: SCHOOL_ID,
          direction: 'IN' as const,
          occurredAt: new Date(),
        })),
      });
    });
    console.log(
      email === '--demo'
        ? `Sinov odamlari: ${ids.length}`
        : 'Sinov odamlari o‘chirildi.',
    );
  } else if (email) {
    const account = await prisma.account.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!account)
      throw new Error(
        'Bu email bilan hisob yo‘q. Avval saytda ro‘yxatdan o‘ting.',
      );
    await app
      .get(MembershipsService)
      .open(account.personId, school.id, role as SystemRoleCode);
    console.log(`A’zolik ochildi: ${role}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await app.close();
}
