import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { today } from '../src/common/calendar.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

const iso = (date: Date) => date.toISOString().slice(0, 10);

describe('Sinflar (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let schoolId: string;
  let otherSchoolId: string;
  let admin: string;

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

  const createSchool = async (name: string) =>
    (await prisma.school.create({ data: { name, region: '-', address: '-' } }))
      .id;
  /** Hisobsiz shaxs: kirish kerak bo‘lmagan joyda yetarli. */
  const person = async (
    fullName: string,
    roleCode: SystemRoleCode,
    school = schoolId,
  ) => {
    const { id } = await prisma.person.create({ data: { fullName } });
    await app.get(MembershipsService).open(id, school, roleCode);
    const membership = await prisma.schoolMembership.findFirstOrThrow({
      where: { personId: id },
    });
    return { id, membershipId: membership.id };
  };
  const signedIn = async (
    name: string,
    roleCode: SystemRoleCode,
    school = schoolId,
  ) => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: name,
        email: `${name.toLowerCase()}@example.com`,
        password: 'sinov-parol',
      })
      .expect(201);
    await app
      .get(MembershipsService)
      .open(res.body.user.personId, school, roleCode);
    return (res.get('Set-Cookie') ?? [])[0].split(';')[0];
  };
  const call = (
    method: 'get' | 'post' | 'put' | 'delete',
    path = '',
    cookie = admin,
    school = schoolId,
  ) =>
    request(app.getHttpServer())
      [method](`/schools/${school}/class-groups${path}`)
      .set('Cookie', cookie);
  const body = (extra = {}) => ({
    grade: 7,
    name: 'A',
    capacity: 2,
    homeroomMembershipId: null,
    ...extra,
  });
  const open = async (extra = {}): Promise<string> =>
    (await call('post').send(body(extra)).expect(201)).body.id;
  const enroll = (id: string, studentIds: string[], extra = {}) =>
    call('post', `/${id}/enrollments`).send({ studentIds, ...extra });

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    otherSchoolId = await createSchool('B maktab');
    admin = await signedIn('Admin', 'SCHOOL_ADMIN');
  });

  it('sinf ochadi, nomi yil va daraja ichida takrorlanmaydi', async () => {
    const teacher = await person('Ustoz', 'TEACHER');
    const { body: created } = await call('post')
      .send(body({ name: ' a ', homeroomMembershipId: teacher.membershipId }))
      .expect(201);
    expect(created).toMatchObject({
      grade: 7,
      name: 'A',
      capacity: 2,
      studentCount: 0,
      homeroom: { membershipId: teacher.membershipId, fullName: 'Ustoz' },
    });
    const { body: error } = await call('post').send(body()).expect(409);
    expect(error).toMatchObject({
      code: 'CLASS_EXISTS',
      fieldErrors: { name: [expect.any(String)] },
    });
    await open({ grade: 10 });
    await open({ name: 'B' });
    const { body: list } = await call('get').expect(200);
    expect(list.academicYear).toMatch(/^\d{4}\/\d{4}$/);
    expect(
      list.items.map((g: { grade: number; name: string }) => [g.grade, g.name]),
    ).toEqual([
      [7, 'A'],
      [7, 'B'],
      [10, 'A'],
    ]);
    // Boshqa maktabda shu nom band emas.
    const other = await signedIn('Boshqa', 'SCHOOL_ADMIN', otherSchoolId);
    await call('post', '', other, otherSchoolId).send(body()).expect(201);
  });

  it('noto‘g‘ri kiritishni rad etadi', async () => {
    for (const extra of [
      { grade: 0 },
      { grade: 12 },
      { name: '7-A' },
      { name: '' },
      { capacity: 0 },
      { capacity: 1.5 },
      { homeroomMembershipId: 'x' },
    ])
      await call('post').send(body(extra)).expect(400);

    const student = await person('O‘quvchi', 'STUDENT');
    const foreign = await person('Begona', 'TEACHER', otherSchoolId);
    for (const { membershipId } of [student, foreign])
      expect(
        (
          await call('post')
            .send(body({ homeroomMembershipId: membershipId }))
            .expect(409)
        ).body.code,
      ).toBe('NOT_A_TEACHER');
  });

  it('o‘zgartiradi, bo‘sh sinfni o‘chiradi, o‘quvchi o‘qiganini o‘chirmaydi', async () => {
    const id = await open();
    await open({ name: 'B' });
    await call('put', `/${id}`)
      .send(body({ name: 'B' }))
      .expect(409);
    const { body: changed } = await call('put', `/${id}`)
      .send(body({ name: 'V', capacity: 30 }))
      .expect(200);
    expect(changed).toMatchObject({ id, name: 'V', capacity: 30 });

    const { id: student } = await person('O‘quvchi', 'STUDENT');
    await enroll(id, [student]).expect(200);
    const { body: detail } = await call('get', `/${id}`).expect(200);
    await call('delete', `/${id}/enrollments/${detail.students[0].id}`).expect(
      200,
    );
    expect((await call('delete', `/${id}`).expect(409)).body.code).toBe(
      'CLASS_HAS_HISTORY',
    );
    const empty = await open({ grade: 1 });
    await call('delete', `/${empty}`).expect(200);
    await call('get', `/${empty}`).expect(404);
  });

  it('biriktiradi, boshqa sinfga ko‘chiradi va tarixni saqlaydi', async () => {
    const [a, b] = [await open(), await open({ name: 'B' })];
    const [ali, vali] = [
      await person('Ali', 'STUDENT'),
      await person('Vali', 'STUDENT'),
    ];
    expect((await call('get')).body.unassignedCount).toBe(2);
    const first = await enroll(a, [ali.id, vali.id]).expect(200);
    expect(first.body).toMatchObject({ studentCount: 2, addedCount: 2 });
    const again = await enroll(a, [ali.id, vali.id]).expect(200);
    expect(again.body).toMatchObject({ studentCount: 2, addedCount: 0 });
    expect((await call('get')).body.unassignedCount).toBe(0);

    // Qidiruvsiz faqat sinfi yo‘qlar, qidiruvda boshqa sinfdagilar ham.
    expect((await call('get', `/${b}/candidates`)).body.items).toEqual([]);
    const found = await call('get', `/${b}/candidates?search=ali`).expect(200);
    expect(
      found.body.items.map((c: { fullName: string; className: string }) => [
        c.fullName,
        c.className,
      ]),
    ).toEqual([
      ['Ali', '7-A'],
      ['Vali', '7-A'],
    ]);
    expect(
      (await call('get', `/${a}/candidates?search=ali`)).body.items,
    ).toEqual([]);

    await enroll(b, [ali.id]).expect(200);
    expect(
      await prisma.studentEnrollment.findMany({
        where: { studentId: ali.id },
        orderBy: { createdAt: 'asc' },
        select: { classGroupId: true, status: true, endsOn: true },
      }),
    ).toEqual([
      { classGroupId: a, status: 'TRANSFERRED', endsOn: today() },
      { classGroupId: b, status: 'ACTIVE', endsOn: null },
    ]);
    const { body: detail } = await call('get', `/${b}`).expect(200);
    expect(detail.students).toEqual([
      {
        id: expect.any(String),
        publicId: expect.stringMatching(/^\d{8}$/),
        fullName: 'Ali',
        photoUrl: null,
        startsOn: iso(today()),
      },
    ]);
    expect(
      await prisma.activityEvent.count({
        where: { action: 'STUDENT_ENROLLED', subjectId: ali.id },
      }),
    ).toBe(2);
  });

  it('sig‘im to‘lsa alohida tasdiq so‘raydi, parallel so‘rovda ham oshmaydi', async () => {
    const id = await open();
    const students = await Promise.all(
      ['Bir', 'Ikki', 'Uch', 'To‘rt'].map((name) => person(name, 'STUDENT')),
    );
    const ids = students.map((student) => student.id);
    expect((await enroll(id, ids.slice(0, 3)).expect(409)).body.code).toBe(
      'CLASS_FULL',
    );
    expect(await prisma.studentEnrollment.count()).toBe(0);
    const results = await Promise.all(
      ids.map((student) => enroll(id, [student])),
    );
    expect(
      results.map(({ status }) => status).toSorted((a, b) => a - b),
    ).toEqual([200, 200, 409, 409]);
    const { body: over } = await enroll(id, ids, { overCapacity: true }).expect(
      200,
    );
    expect(over).toMatchObject({ studentCount: 4, capacity: 2, addedCount: 2 });
  });

  it('bir o‘quvchi parallel so‘rovda ikki sinfga tushmaydi', async () => {
    const [a, b] = [await open(), await open({ name: 'B' })];
    const { id } = await person('Ali', 'STUDENT');
    await Promise.all([enroll(a, [id]), enroll(b, [id])]);
    expect(
      await prisma.studentEnrollment.count({
        where: { studentId: id, status: 'ACTIVE' },
      }),
    ).toBe(1);
  });

  it('faqat shu maktabning o‘quvchisini biriktiradi, xato bo‘lsa hech kim qo‘shilmaydi', async () => {
    const id = await open();
    const ali = await person('Ali', 'STUDENT');
    const teacher = await person('Ustoz', 'TEACHER');
    const foreign = await person('Begona', 'STUDENT', otherSchoolId);
    for (const wrong of [teacher, foreign])
      expect((await enroll(id, [ali.id, wrong.id]).expect(409)).body.code).toBe(
        'NOT_SCHOOL_STUDENT',
      );
    await enroll(id, []).expect(400);
    await enroll(id, [ali.id, ali.id]).expect(400);
    expect(await prisma.studentEnrollment.count()).toBe(0);
  });

  it('roli tugagan o‘quvchi sinfdan chiqadi, o‘qituvchi esa rahbar bo‘lmay qoladi', async () => {
    const teacher = await person('Ustoz', 'TEACHER');
    const id = await open({ homeroomMembershipId: teacher.membershipId });
    const ali = await person('Ali', 'STUDENT');
    await enroll(id, [ali.id]).expect(200);
    const end = (membershipId: string) =>
      request(app.getHttpServer())
        .delete(`/schools/${schoolId}/memberships/${membershipId}`)
        .set('Cookie', admin)
        .expect(200);
    await end(ali.membershipId);
    await end(teacher.membershipId);
    const { body: detail } = await call('get', `/${id}`).expect(200);
    expect(detail).toMatchObject({
      studentCount: 0,
      students: [],
      homeroom: null,
    });

    // Maktabga qaytib yangi sinfga kirgan o‘quvchiga eski rolni takror tugatish ta’sir qilmaydi.
    await app.get(MembershipsService).open(ali.id, schoolId, 'STUDENT');
    await enroll(id, [ali.id]).expect(200);
    await end(ali.membershipId);
    expect((await call('get', `/${id}`)).body.studentCount).toBe(1);
  });

  it('direktor va o‘quv ishlari mudiri ham sinf ochadi va o‘quvchi biriktiradi', async () => {
    const { id: student } = await person('Ali', 'STUDENT');
    await prisma.personPhoto.create({
      data: { personId: student, data: Buffer.from([0xff, 0xd8, 0xff]) },
    });
    const leaders = [
      ['Direktor', 'DIRECTOR', 'A', expect.stringContaining('/photo?v=')],
      ['Mudir', 'ACADEMIC_MANAGER', 'B', null],
    ] as const;
    for (const [name, role, letter, photo] of leaders) {
      const cookie = await signedIn(name, role);
      const { body: group } = await call('post', '', cookie)
        .send(body({ name: letter }))
        .expect(201);
      const found = await call(
        'get',
        `/${group.id}/candidates?search=ali`,
        cookie,
      ).expect(200);
      expect(found.body.items[0].photoUrl).toEqual(photo);
      await call('post', `/${group.id}/enrollments`, cookie)
        .send({ studentIds: [student] })
        .expect(200);
      await call('put', `/${group.id}`, cookie)
        .send(body({ name: letter, capacity: 5 }))
        .expect(200);
    }
  });

  it('oddiy xodim faqat ko‘radi, o‘quvchi, ota-ona va begona maktab ko‘rmaydi', async () => {
    const id = await open();
    const { id: student } = await person('Ali', 'STUDENT');
    await enroll(id, [student]).expect(200);
    await prisma.personPhoto.create({
      data: { personId: student, data: Buffer.from([0xff, 0xd8, 0xff]) },
    });
    const teacher = await signedIn('Ustoz', 'TEACHER');
    await call('get', '', teacher).expect(200);
    const seen = await call('get', `/${id}`, teacher).expect(200);
    expect(seen.body.students[0].photoUrl).toBeNull();
    const own = await call('get', `/${id}`).expect(200);
    expect(own.body.students[0].photoUrl).toContain('/photo?v=');

    const accountant = await signedIn('Hisobchi', 'ACCOUNTANT');
    const officer = await signedIn('Qabul', 'ADMISSION_OFFICER');
    for (const cookie of [teacher, accountant, officer]) {
      await call('post', '', cookie).send(body()).expect(403);
      await call('put', `/${id}`, cookie).send(body()).expect(403);
      await call('delete', `/${id}`, cookie).expect(403);
      await call('get', `/${id}/candidates`, cookie).expect(403);
      await call('post', `/${id}/enrollments`, cookie)
        .send({ studentIds: [student] })
        .expect(403);
    }
    for (const role of ['STUDENT', 'PARENT'] as const) {
      const cookie = await signedIn(role, role);
      await call('get', '', cookie).expect(403);
      await call('get', `/${id}`, cookie).expect(403);
    }
    const other = await signedIn('Boshqa', 'SCHOOL_ADMIN', otherSchoolId);
    await call('get', '', other).expect(403);
    await call('get', `/${id}`, other, otherSchoolId).expect(404);
    await call('put', `/${id}`, other, otherSchoolId).send(body()).expect(404);
    await call('post', `/${id}/enrollments`, other, otherSchoolId)
      .send({ studentIds: [student] })
      .expect(404);
  });
});
