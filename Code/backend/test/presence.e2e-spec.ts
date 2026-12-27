import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { startOfToday, today } from '../src/common/calendar.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

interface Person {
  personId: string;
  publicId: string;
  cookie: string;
}

describe('Turniket va maktabda borlik (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let schoolId: string;
  let otherSchoolId: string;
  let admin: Person;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
    prisma = app.get(PrismaService);
  });
  afterAll(async () => {
    await app?.close();
  });

  const register = async (name: string): Promise<Person> => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: name,
        email: `${name.toLowerCase()}@example.com`,
        password: 'sinov-parol',
      })
      .expect(201);
    return {
      ...res.body.user,
      cookie: (res.get('Set-Cookie') ?? [])[0].split(';')[0],
    };
  };
  const createSchool = async (name: string) =>
    (await prisma.school.create({ data: { name, region: '-', address: '-' } }))
      .id;
  const join = (person: Person, roleCode: SystemRoleCode, school = schoolId) =>
    app.get(MembershipsService).open(person.personId, school, roleCode);
  const call = (
    method: 'get' | 'post',
    path: string,
    as = admin,
    school = schoolId,
  ) =>
    request(app.getHttpServer())
      [method](`/schools/${school}${path}`)
      .set('Cookie', as.cookie);

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    otherSchoolId = await createSchool('B maktab');
    admin = await register('Admin');
    await join(admin, 'SCHOOL_ADMIN');
  });

  const tap = (person: { publicId: string }, as = admin) =>
    call('post', '/gate-passages', as).send({ code: person.publicId });
  const mine = async (person: Person) =>
    (
      await request(app.getHttpServer())
        .get('/me/presence')
        .set('Cookie', person.cookie)
        .expect(200)
    ).body.presence;
  /** Oldingi o‘tishlarni vaqtda orqaga suradi: takror himoyasi ish bermasin. */
  const wait = async (ms = 60_000) => {
    for (const { id, occurredAt } of await prisma.gatePassage.findMany()) {
      await prisma.gatePassage.update({
        where: { id },
        data: { occurredAt: new Date(occurredAt.getTime() - ms) },
      });
    }
  };

  it('kirganda belgi yonadi, chiqqanda o‘chadi, tarix qoladi', async () => {
    const pupil = await register('Bola');
    await join(pupil, 'STUDENT');
    expect(await mine(pupil)).toMatchObject({
      present: false,
      changedAt: null,
    });

    // Bir tegishda ikki marta o‘qilgan karta va parallel so‘rovlar bitta o‘tish.
    const taps = await Promise.all([tap(pupil), tap(pupil), tap(pupil)]);
    for (const { status, body } of taps) {
      expect(status).toBe(200);
      expect(body).toMatchObject({
        direction: 'IN',
        person: { fullName: 'Bola' },
      });
    }
    expect(await prisma.gatePassage.count()).toBe(1);
    expect(await mine(pupil)).toMatchObject({
      present: true,
      changedAt: taps[0].body.occurredAt,
    });
    const { body: list } = await call('get', '/members?group=students').expect(
      200,
    );
    expect(list.items).toMatchObject([{ fullName: 'Bola', present: true }]);

    await wait();
    expect((await tap(pupil).expect(200)).body.direction).toBe('OUT');
    expect(await mine(pupil)).toMatchObject({ present: false });
    expect(await prisma.gatePassage.count()).toBe(2);
  });

  it('kechagi kirish bugunga o‘tmaydi', async () => {
    const pupil = await register('Bola');
    await join(pupil, 'STUDENT');
    await prisma.gatePassage.create({
      data: {
        personId: pupil.personId,
        schoolId,
        direction: 'IN',
        occurredAt: new Date(startOfToday().getTime() - 1),
      },
    });
    expect(await mine(pupil)).toMatchObject({
      present: false,
      changedAt: null,
    });
    expect((await tap(pupil)).body.direction).toBe('IN');
  });

  it('sonlar: har odam bir marta, ketgan va kartasizlar sanalmaydi', async () => {
    const [pupil, teacher, clerk, mother, gone] = [
      await register('Bola'),
      await register('Ustoz'),
      await register('Hisobchi'),
      await register('Ona'),
      await register('Ketgan'),
    ];
    await join(pupil, 'STUDENT');
    await join(teacher, 'TEACHER');
    await join(teacher, 'ACADEMIC_MANAGER');
    await join(clerk, 'ACCOUNTANT');
    await join(mother, 'PARENT');
    await join(gone, 'STUDENT');
    await tap(teacher).expect(200);
    await tap(gone).expect(200);
    await prisma.schoolMembership.updateMany({
      where: { personId: gone.personId },
      data: { status: 'ENDED', endsOn: today() },
    });
    expect((await call('get', '/presence').expect(200)).body).toEqual({
      students: { present: 0, total: 1 },
      teachers: { present: 1, total: 1 },
      otherStaff: { present: 0, total: 1 },
    });
    expect((await tap(mother).expect(403)).body.code).toBe('CARD_NOT_ACCEPTED');
    expect((await tap(admin).expect(403)).body.code).toBe('CARD_NOT_ACCEPTED');
    expect(await mine(admin)).toBeNull();
  });

  it('noto‘g‘ri karta, begona maktab va ruxsat', async () => {
    const pupil = await register('Bola');
    const stranger = await register('Begona');
    await join(pupil, 'STUDENT');
    await join(stranger, 'STUDENT', otherSchoolId);
    await tap({ publicId: '12' }).expect(400);
    await tap({ publicId: '99999999' }).expect(404);
    await tap(stranger).expect(403);
    // O‘quvchi o‘zini o‘zi belgilay olmaydi va umumiy sonlarni ko‘rmaydi.
    await tap(pupil, pupil).expect(403);
    await call('get', '/presence', pupil).expect(403);
    await request(app.getHttpServer())
      .get(`/schools/${schoolId}/presence`)
      .expect(401);
    expect(await prisma.gatePassage.count()).toBe(0);
  });
});
