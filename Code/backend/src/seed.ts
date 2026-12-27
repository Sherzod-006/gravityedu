/**
 * Mahalliy sinov ma’lumoti: bitta maktab va ixtiyoriy ravishda unga a’zolik.
 * npm run db:seed -- email@example.com [ROL]
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { MembershipsService } from './modules/people/memberships.service.js';
import { ROLE_CODES, type RoleCode } from './modules/people/roles.js';
import { PrismaService } from './prisma/prisma.service.js';

const SCHOOL_ID = '5c400100-0000-4000-8000-000000000001';

const [email, role = 'SCHOOL_ADMIN'] = process.argv.slice(2);
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error'],
});
try {
  const { hostname } = new URL(process.env.DATABASE_URL ?? '');
  if (!['localhost', '127.0.0.1'].includes(hostname)) {
    throw new Error('Sinov ma’lumoti faqat mahalliy bazaga yoziladi.');
  }
  if (!ROLE_CODES.includes(role as RoleCode)) {
    throw new Error(`Rol noto‘g‘ri. Mumkin: ${ROLE_CODES.join(', ')}`);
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

  if (email) {
    const account = await prisma.account.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!account)
      throw new Error(
        'Bu email bilan hisob yo‘q. Avval saytda ro‘yxatdan o‘ting.',
      );
    await app
      .get(MembershipsService)
      .open(account.personId, school.id, role as RoleCode);
    console.log(`A’zolik ochildi: ${role}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await app.close();
}
