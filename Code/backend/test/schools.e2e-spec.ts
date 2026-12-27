import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { MembershipStatus } from '../generated/prisma/client.js';
import { AppModule } from '../src/app.module.js';
import { today } from '../src/common/calendar.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import { SchoolRolesService } from '../src/modules/people/school-roles.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

const day = (offset: number) =>
  new Date(today().getTime() + offset * 86_400_000);

describe('Maktab kabineti (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let personId: string;
  let schoolId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
    prisma = app.get(PrismaService);
  });

  const createSchool = async (name: string) =>
    (
      await prisma.school.create({
        data: { name, region: 'Toshkent', address: '-' },
      })
    ).id;

  beforeEach(async () => {
    await cleanDatabase(prisma);
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: 'Sinov Shaxs',
        email: 'a@example.com',
        password: 'sinov-parol',
      })
      .expect(201);
    cookie = (res.get('Set-Cookie') ?? [])[0].split(';')[0];
    personId = res.body.user.personId;
    schoolId = await createSchool('B maktab');
  });

  afterAll(async () => {
    await app?.close();
  });

  const get = (path: string, as = cookie) =>
    request(app.getHttpServer()).get(path).set('Cookie', as);
  const join = async ({
    schoolId: school = schoolId,
    roleCode = 'TEACHER',
    ...data
  }: {
    schoolId?: string;
    roleCode?: SystemRoleCode;
    startsOn?: Date;
    endsOn?: Date | null;
    status?: MembershipStatus;
  } = {}) =>
    prisma.schoolMembership.create({
      data: {
        personId,
        schoolId: school,
        roleId: await app.get(SchoolRolesService).idOf(school, roleCode),
        roleCode,
        startsOn: day(0),
        status: 'ACTIVE',
        ...data,
      },
    });

  it('kirilmagan bo‘lsa 401', async () => {
    await join();
    for (const path of ['/me/schools', `/schools/${schoolId}/workspace`]) {
      const { body } = await get(path, '').expect(401);
      expect(body.code).toBe('UNAUTHENTICATED');
    }
  });

  it('a’zo o‘z maktabi va barcha rollarini ko‘radi', async () => {
    await join();
    await join({ roleCode: 'DIRECTOR' });
    const { body } = await get(`/schools/${schoolId}/workspace`).expect(200);
    expect(body).toEqual({
      school: { id: schoolId, name: 'B maktab' },
      roles: ['TEACHER', 'DIRECTOR'],
      permissions: [
        'STAFF_VIEW',
        'STUDENTS_VIEW',
        'CLASSES_VIEW',
        'CLASSES_MANAGE',
        'GUARDIANS_VIEW',
        'STATISTICS_VIEW',
        'ACTIVITY_VIEW',
      ],
    });
  });

  it('begona, mavjud bo‘lmagan va noto‘g‘ri maktabga bir xil 403', async () => {
    await join();
    const other = await createSchool('A maktab');
    const bodies = [];
    for (const id of [other, crypto.randomUUID(), 'demo']) {
      const { body } = await get(`/schools/${id}/workspace`).expect(403);
      bodies.push(body);
    }
    expect(bodies[0].code).toBe('SCHOOL_ACCESS_DENIED');
    expect(bodies[1]).toEqual(bodies[0]);
    expect(bodies[2]).toEqual(bodies[0]);
  });

  it.each([
    ['kutilayotgan', { status: 'PENDING' }, 403],
    ['tugatilgan', { status: 'ENDED' }, 403],
    ['ertaga boshlanadigan', { startsOn: day(1) }, 403],
    ['kecha tugagan', { startsOn: day(-9), endsOn: day(-1) }, 403],
    ['bugun tugaydigan', { startsOn: day(-9), endsOn: day(0) }, 200],
  ] as const)('%s a’zolik → %#', async (_, data, status) => {
    await join(data);
    await get(`/schools/${schoolId}/workspace`).expect(status);
    const { body } = await get('/me/schools').expect(200);
    expect(body.items).toHaveLength(status === 200 ? 1 : 0);
  });

  it('kabinetlar ro‘yxatida faqat o‘z maktablari bor', async () => {
    const other = await createSchool('A maktab');
    await createSchool('Begona maktab');
    await join();
    await join({ schoolId: other, roleCode: 'PARENT' });
    const { body } = await get('/me/schools').expect(200);
    expect(body).toEqual({
      items: [
        {
          school: { id: other, name: 'A maktab' },
          roles: ['PARENT'],
          permissions: [],
        },
        {
          school: { id: schoolId, name: 'B maktab' },
          roles: ['TEACHER'],
          permissions: ['CLASSES_VIEW', 'GUARDIANS_VIEW'],
        },
      ],
      nextCursor: null,
    });
  });

  it('bir rol parallel ochilsa ham bitta a’zolik qoladi, tugagach qayta ochiladi', async () => {
    const memberships = app.get(MembershipsService);
    const open = () => memberships.open(personId, schoolId, 'TEACHER');
    await Promise.all([open(), open(), open()]);
    expect(await prisma.schoolMembership.count()).toBe(1);
    await prisma.schoolMembership.updateMany({ data: { status: 'ENDED' } });
    await open();
    expect(await prisma.schoolMembership.count()).toBe(2);
  });

  it('tugash sanasi boshlanishidan oldin bo‘lolmaydi', async () => {
    await expect(join({ startsOn: day(0), endsOn: day(-1) })).rejects.toThrow();
  });
});
