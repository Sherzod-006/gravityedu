import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { today } from '../src/common/calendar.js';
import { AppModule } from '../src/app.module.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

interface Person {
  personId: string;
  publicId: string;
  cookie: string;
}

describe('Farzand sahifasi (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let schoolId: string;
  let parent: Person;
  let child: Person;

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
        fullName: `${name} Sinov`,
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
  const staff = async (
    name: string,
    role: SystemRoleCode,
    school = schoolId,
  ) => {
    const person = await register(name);
    await join(person, role, school);
    return person;
  };
  const call = (
    as: Person,
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    path: string,
  ) => request(app.getHttpServer())[method](path).set('Cookie', as.cookie);
  const add = (to = parent, as = child) =>
    call(as, 'post', '/me/guardians').send({
      publicId: to.publicId,
      relationship: 'FATHER',
    });
  const children = async (as = parent) =>
    (await call(as, 'get', '/me/children').expect(200)).body.items;

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    parent = await register('Ona');
    child = await staff('Bola', 'STUDENT');
  });
  const requestLogin = (email: string, password: string) =>
    request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

  /** Bugun `years` yoshga to‘ladigan (`days` kundan keyin) odamning tug‘ilgan kuni. */
  const born = (years: number, days = 0) => {
    const date = new Date(today().getTime() + days * 86_400_000);
    date.setUTCFullYear(date.getUTCFullYear() - years);
    return date.toISOString().slice(0, 10);
  };
  const setBirth = (person: Person, birthDate: string | null) =>
    prisma.person.update({
      where: { id: person.personId },
      data: { birthDate: birthDate && new Date(birthDate) },
    });
  const link = async () => {
    await add().expect(201);
    return (await children())[0].id as string;
  };
  const details = {
    phone: '+998901234567',
    region: 'NAVOI',
    district: null,
    address: null,
  };
  const create = (as = parent, over = {}) =>
    call(as, 'post', '/me/children/profiles').send({
      fullName: 'Kichik Sinov',
      birthDate: born(7),
      relationship: 'MOTHER',
      ...over,
    });

  it('16 ga to‘lmaguncha tahrirlaydi, to‘lgan kuni huquq o‘chadi', async () => {
    const id = await link();
    const path = `/me/children/${id}`;
    const save = (birthDate: string | null) =>
      call(parent, 'put', `${path}/details`).send({ ...details, birthDate });

    // Yoshi noma’lum bo‘lsa tahrirlab bo‘lmaydi.
    expect((await call(parent, 'get', path)).body.editable).toBe(false);
    await save(null).expect(403);

    await setBirth(child, born(16, 1));
    const edited = await save(born(16, 1)).expect(200);
    expect(edited.body).toMatchObject({
      ...details,
      editable: true,
      hasAccount: true,
    });
    const renamed = await call(parent, 'patch', path)
      .send({ fullName: 'Yangi Ism' })
      .expect(200);
    expect(renamed.body.fullName).toBe('Yangi Ism');
    // Ota-ona sanani surib, huquqini uzaytira olmaydi.
    const locked = await save(born(10)).expect(403);
    expect(locked.body.code).toBe('BIRTH_DATE_LOCKED');

    await setBirth(child, born(16));
    const { body } = await call(parent, 'get', path).expect(200);
    expect(body).toMatchObject({ editable: false, fullName: 'Yangi Ism' });
    const photo = Buffer.from([0xff, 0xd8, 0xff, 1]).toString('base64');
    for (const attempt of [
      save(born(16)),
      call(parent, 'patch', path).send({ fullName: 'Boshqa' }),
      call(parent, 'put', `${path}/photo`).send({ photo }),
      call(parent, 'delete', `${path}/photo`),
    ]) {
      expect((await attempt.expect(403)).body.code).toBe('CHILD_NOT_EDITABLE');
    }
    const events = await prisma.activityEvent.findMany({
      where: { action: 'CHILD_CHANGED' },
      orderBy: { createdAt: 'asc' },
    });
    expect(events.map((event) => event.details)).toEqual([
      ['phone', 'region'],
      ['fullName'],
    ]);
    expect(events[0]).toMatchObject({
      personId: parent.personId,
      subjectId: child.personId,
    });
  });

  it('begona, so‘ragan va uzilgan odam farzand sahifasini ocholmaydi', async () => {
    await setBirth(child, born(10));
    await call(parent, 'post', '/me/children')
      .send({ publicId: child.publicId, relationship: 'MOTHER' })
      .expect(201);
    const [{ id }] = await children();
    const path = `/me/children/${id}`;
    await call(parent, 'get', path).expect(404); // Hali qabul qilinmagan.
    await add().expect(201);
    const photo = Buffer.from([0xff, 0xd8, 0xff, 1]).toString('base64');
    const saved = await call(parent, 'put', `${path}/photo`)
      .send({ photo })
      .expect(200);
    await call(parent, 'get', saved.body.photoUrl).expect(200);

    const stranger = await register('Begona');
    for (const [method, rest, sent] of [
      ['get', '', undefined],
      ['get', '/photo', undefined],
      ['patch', '', { fullName: 'X' }],
      ['put', '/details', { ...details, birthDate: null }],
      ['put', '/photo', { photo }],
      ['delete', '/photo', undefined],
      ['post', '/account', { email: 'x@example.com', password: 'parol-123' }],
      ['get', '/guardians', undefined],
    ] as const) {
      await call(stranger, method, `${path}${rest}`).send(sent).expect(404);
    }
    await call(parent, 'delete', path).expect(200);
    await call(parent, 'get', path).expect(404);
    await call(parent, 'get', `${path}/photo`).expect(404);
  });

  it('turniket kunlari ko‘rinadi', async () => {
    const id = await link();
    const at = (daysAgo: number, hour: number) =>
      new Date(today().getTime() - daysAgo * 86_400_000 + hour * 3_600_000);
    await prisma.gatePassage.createMany({
      data: [
        { direction: 'IN' as const, occurredAt: at(2, 3) },
        { direction: 'OUT' as const, occurredAt: at(2, 6) },
        { direction: 'IN' as const, occurredAt: at(2, 7) },
        { direction: 'OUT' as const, occurredAt: at(2, 10) },
        { direction: 'IN' as const, occurredAt: at(1, 4) },
        { direction: 'IN' as const, occurredAt: at(40, 4) },
      ].map((row) => ({ ...row, schoolId, personId: child.personId })),
    });
    const { body } = await call(parent, 'get', `/me/children/${id}`);
    const date = (daysAgo: number) => at(daysAgo, 0).toISOString().slice(0, 10);
    expect(body.days).toEqual([
      { date: date(1), arrivedAt: at(1, 4).toISOString(), leftAt: null },
      {
        date: date(2),
        arrivedAt: at(2, 3).toISOString(),
        leftAt: at(2, 10).toISOString(),
      },
    ]);
  });

  it('telefoni yo‘q farzand ochiladi, ota-onasi foydalanadi va hisobni topshiradi', async () => {
    const old = await create(parent, { birthDate: born(16) }).expect(400);
    expect(old.body.fieldErrors.birthDate).toHaveLength(1);
    // Tugma bir necha marta bosilsa ham bitta bola.
    const [{ body: kid }] = await Promise.all([create(), create(), create()]);
    expect(kid).toMatchObject({
      hasAccount: false,
      editable: true,
      schools: [],
    });
    expect(await children()).toHaveLength(1);
    const path = `/me/children/${kid.id}`;

    // Yagona ota-ona uni egasiz qoldira olmaydi.
    const alone = await call(parent, 'delete', path).expect(409);
    expect(alone.body.code).toBe('CHILD_NEEDS_GUARDIAN');
    expect(await children()).toHaveLength(1);

    // Hisobi yo‘q farzandning sanasi tuzatiladi, lekin 16 dan oshirib bo‘lmaydi.
    const save = (birthDate: string | null) =>
      call(parent, 'put', `${path}/details`).send({ ...details, birthDate });
    await save(born(8)).expect(200);
    await save(born(20)).expect(400);
    await save(null).expect(400);

    // Maktab unga rol beradi, ikkinchi ota-onaning so‘roviga birinchisi javob beradi.
    const admin = await staff('Admin', 'SCHOOL_ADMIN');
    await call(admin, 'post', `/schools/${schoolId}/memberships`)
      .send({ publicId: kid.publicId, roleCode: 'STUDENT' })
      .expect(201);
    const father = await register('Otasi');
    await call(father, 'post', '/me/children')
      .send({ publicId: kid.publicId, relationship: 'FATHER' })
      .expect(201);
    expect((await children())[0].child).toMatchObject({
      hasAccount: false,
      pendingGuardians: 1,
      schools: ['A maktab'],
    });
    const list = await call(parent, 'get', `${path}/guardians`).expect(200);
    const asked = list.body.items.find(
      ({ status }: { status: string }) => status === 'PENDING',
    );
    await call(father, 'get', `${path}/guardians`).expect(404);
    await call(parent, 'post', `${path}/guardians/${asked.id}/accept`).expect(
      200,
    );
    expect((await children(father))[0].status).toBe('ACTIVE');

    // Topshirish: email band bo‘lsa ochilmaydi.
    const open = (email: string) =>
      call(parent, 'post', `${path}/account`).send({
        email,
        password: 'bola-parol',
      });
    const taken = await open('ona@example.com').expect(409);
    expect(taken.body.code).toBe('EMAIL_TAKEN');
    const opened = await open('kichik@example.com').expect(201);
    expect(opened.body.hasAccount).toBe(true);
    expect((await open('boshqa@example.com').expect(409)).body.code).toBe(
      'CHILD_HAS_ACCOUNT',
    );

    // Farzand o‘sha profil va rol bilan kiradi, ota-ona endi uning o‘rniga ish ko‘rmaydi.
    const login = await requestLogin('kichik@example.com', 'bola-parol');
    expect(login.body.user.publicId).toBe(kid.publicId);
    expect((await children())[0].child).toMatchObject({
      hasAccount: true,
      schools: ['A maktab'],
    });
    await call(parent, 'get', `${path}/guardians`).expect(403);
    expect((await save(born(9)).expect(403)).body.code).toBe(
      'BIRTH_DATE_LOCKED',
    );
    await call(parent, 'delete', path).expect(200);
  });

  it('ikki ota-ona bir vaqtda uzsa ham bola egasiz qolmaydi', async () => {
    const { body: kid } = await create().expect(201);
    const father = await register('Otasi');
    const { studentId } = await prisma.guardianLink.findUniqueOrThrow({
      where: { id: kid.id },
    });
    const second = await prisma.guardianLink.create({
      data: {
        guardianId: father.personId,
        studentId,
        relationship: 'FATHER',
        status: 'ACTIVE',
        addedByStudent: false,
        startsOn: today(),
      },
    });
    const results = await Promise.all([
      call(parent, 'delete', `/me/children/${kid.id}`),
      call(father, 'delete', `/me/children/${second.id}`),
    ]);
    expect(results.map(({ status }) => status).sort((a, b) => a - b)).toEqual([
      200, 409,
    ]);
  });
});
