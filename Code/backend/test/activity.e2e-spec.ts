import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { RoleCode } from '../src/modules/people/roles.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

interface Person {
  personId: string;
  publicId: string;
  cookie: string;
}

describe('Faoliyat tarixi (e2e)', () => {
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
  const join = (person: Person, roleCode: RoleCode, school = schoolId) =>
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
    (await call('get', '/my-presence', person).expect(200)).body.presence;
  /** Oldingi o‘tishlarni vaqtda orqaga suradi: takror himoyasi ish bermasin. */
  const wait = async (ms = 60_000) => {
    for (const { id, occurredAt } of await prisma.gatePassage.findMany()) {
      await prisma.gatePassage.update({
        where: { id },
        data: { occurredAt: new Date(occurredAt.getTime() - ms) },
      });
    }
  };

  const own = async (person: Person, query = '') =>
    (
      await request(app.getHttpServer())
        .get(`/me/activity${query}`)
        .set('Cookie', person.cookie)
        .expect(200)
    ).body;
  const seen = (person: Person, as = admin, school = schoolId) =>
    call('get', `/members/${person.publicId}/activity`, as, school);
  const patch = (person: Person, fullName: string) =>
    request(app.getHttpServer())
      .patch('/me')
      .set('Cookie', person.cookie)
      .send({ fullName })
      .expect(200);
  const actions = ({ items }: { items: { action: string }[] }) =>
    items.map(({ action }) => action);

  it('amal joyi bilan yoziladi: maktabda, tashqarida yoki noma’lum', async () => {
    const pupil = await register('Bola');
    await join(pupil, 'STUDENT');
    await patch(pupil, 'Bola 2');
    await tap(pupil).expect(200);
    await patch(pupil, 'Bola 3');
    await patch(pupil, 'Bola 3'); // O‘zgarmagan ism yozilmaydi.
    await wait();
    await tap(pupil).expect(200);
    const details = {
      birthDate: null,
      phone: '+998901234567',
      region: 'NAVOI',
      district: null,
      address: null,
    };
    await request(app.getHttpServer())
      .put('/me/details')
      .set('Cookie', pupil.cookie)
      .send(details)
      .expect(200);

    const list = await own(pupil);
    expect(
      list.items.map(
        ({
          action,
          atSchool,
        }: {
          action: string;
          atSchool: boolean | null;
        }) => [action, atSchool],
      ),
    ).toEqual([
      ['DETAILS_CHANGED', false],
      ['NAME_CHANGED', true],
      ['NAME_CHANGED', false],
      ['SIGNED_UP', null],
    ]);
    expect(list.items[0].details).toEqual(['phone', 'region']);
    // Qiymatlarning o‘zi tarixga tushmaydi.
    expect(JSON.stringify(await prisma.activityEvent.findMany())).not.toContain(
      '901234567',
    );
    const first = await own(pupil, '?limit=2');
    const second = await own(pupil, `?limit=2&cursor=${first.nextCursor}`);
    expect([...actions(first), ...actions(second)]).toEqual(actions(list));
  });

  it('navbar uchun holat: istalgan maktabida bo‘lsa yonadi', async () => {
    const teacher = await register('Ustoz');
    const presence = async (person: Person) =>
      (
        await request(app.getHttpServer())
          .get('/me/presence')
          .set('Cookie', person.cookie)
          .expect(200)
      ).body.presence;
    expect(await presence(teacher)).toBeNull();
    await join(teacher, 'TEACHER');
    await join(teacher, 'TEACHER', otherSchoolId);
    expect(await presence(teacher)).toEqual({
      present: false,
      changedAt: null,
      school: null,
    });
    await tap(teacher).expect(200);
    expect(await presence(teacher)).toMatchObject({
      present: true,
      school: { id: schoolId },
    });
    expect(await presence(admin)).toBeNull();
    await request(app.getHttpServer()).get('/me/presence').expect(401);
  });

  it('rahbariyat profil orqali ko‘radi, boshqa maktab ishlari ko‘rinmaydi', async () => {
    const teacher = await register('Ustoz');
    const director = await register('Direktor');
    await join(director, 'DIRECTOR');
    await join(teacher, 'TEACHER');
    await join(teacher, 'SCHOOL_ADMIN', otherSchoolId);
    await join(teacher, 'TEACHER', otherSchoolId);
    await tap(teacher).expect(200);
    await patch(teacher, 'Ustoz 2');
    const pupil = await register('Bola');
    await call('post', '/memberships', teacher, otherSchoolId)
      .send({ publicId: pupil.publicId, roleCode: 'STUDENT' })
      .expect(201);

    expect(actions(await own(teacher))).toEqual([
      'ROLE_ASSIGNED',
      'NAME_CHANGED',
      'SIGNED_UP',
    ]);
    expect((await own(teacher)).items[0]).toMatchObject({
      subjectName: 'Bola',
      details: ['STUDENT'],
    });
    for (const viewer of [admin, director]) {
      const { body } = await seen(teacher, viewer).expect(200);
      expect(actions(body)).toEqual(['NAME_CHANGED', 'SIGNED_UP']);
      expect(body.items[0].atSchool).toBe(true);
      const profile = await call(
        'get',
        `/members/${teacher.publicId}`,
        viewer,
      ).expect(200);
      expect(profile.body).toMatchObject({
        fullName: 'Ustoz 2',
        presence: { present: true },
      });
      expect(profile.body.phone).toBeUndefined();
    }
    // Ikkinchi maktab uchun u o‘sha payt maktabdan tashqarida edi.
    const other = await seen(teacher, teacher, otherSchoolId).expect(200);
    expect(other.body.items[1]).toMatchObject({
      action: 'NAME_CHANGED',
      atSchool: false,
    });

    // Qo‘shilishidan oldingi amallari ko‘rinmaydi.
    await prisma.activityEvent.updateMany({
      where: { action: 'SIGNED_UP', personId: teacher.personId },
      data: { createdAt: new Date(Date.now() - 3 * 86_400_000) },
    });
    expect(actions((await seen(teacher)).body)).toEqual(['NAME_CHANGED']);
  });

  it('begona va o‘quvchi boshqaning tarixini ko‘rmaydi', async () => {
    const pupil = await register('Bola');
    const stranger = await register('Begona');
    await join(pupil, 'STUDENT');
    await seen(admin, pupil).expect(403);
    await seen(pupil, pupil).expect(403);
    await seen(pupil, stranger).expect(403);
    // A’zo bo‘lmagan odamning profili ID bilgan administratorga ham ochilmaydi.
    await seen(stranger).expect(404);
    await call('get', `/members/${stranger.publicId}`).expect(404);
    await request(app.getHttpServer()).get('/me/activity').expect(401);
  });
});
