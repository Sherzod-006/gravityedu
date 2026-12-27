import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import type { SchoolRoleView } from '../src/modules/people/school-roles.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

interface Person {
  personId: string;
  publicId: string;
  cookie: string;
}

describe('Maktab rollari (e2e)', () => {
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

  const createSchool = async (name: string) =>
    (await prisma.school.create({ data: { name, region: '-', address: '-' } }))
      .id;
  const signIn = async (
    name: string,
    code?: SystemRoleCode,
    school = schoolId,
  ): Promise<Person> => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: name,
        email: `${name.toLowerCase()}@example.com`,
        password: 'sinov-parol',
      })
      .expect(201);
    const { personId, publicId } = res.body.user;
    if (code) await app.get(MembershipsService).open(personId, school, code);
    return {
      personId,
      publicId,
      cookie: (res.get('Set-Cookie') ?? [])[0].split(';')[0],
    };
  };
  const call = (
    method: 'get' | 'post' | 'put' | 'delete',
    path: string,
    as = admin,
    school = schoolId,
  ) =>
    request(app.getHttpServer())
      [method](`/schools/${school}${path}`)
      .set('Cookie', as.cookie);
  const roles = async (as = admin): Promise<SchoolRoleView[]> =>
    (await call('get', '/roles', as).expect(200)).body.items;
  /** Tizim rolini kodi, maktabnikini nomi bo‘yicha topadi. */
  const role = async (label: string, as = admin) => {
    const found = (await roles(as)).find(
      ({ code, name }) => (name ?? code) === label,
    );
    if (!found) throw new Error(`Rol yo‘q: ${label}`);
    return found;
  };
  const dto = async (superior: string, extra = {}) => ({
    name: 'Psixolog',
    superiorIds: [(await role(superior)).id],
    gradeFrom: null,
    gradeTo: null,
    permissions: ['STUDENTS_VIEW'],
    ...extra,
  });
  const create = async (superior: string, extra = {}, as = admin) =>
    call('post', '/roles', as).send(await dto(superior, extra));
  /** Mavjud rolning qiymatlari ustiga o‘zgarish. */
  const change = async (label: string, extra: object, as = admin) => {
    const { id, name, superiorIds, gradeFrom, gradeTo, permissions } =
      await role(label);
    return call('put', `/roles/${id}`, as).send({
      name,
      superiorIds,
      gradeFrom,
      gradeTo,
      permissions,
      ...extra,
    });
  };
  const give = async (person: Person, label: string, as = admin) =>
    call('post', '/memberships', as).send({
      publicId: person.publicId,
      roleId: (await role(label)).id,
    });
  const permissions = async (person: Person): Promise<string[]> =>
    (await call('get', '/workspace', person).expect(200)).body.permissions;
  const openClass = async (grade: number, homeroomMembershipId?: string) =>
    (
      await call('post', '/class-groups')
        .send({
          grade,
          name: 'A',
          capacity: 30,
          homeroomMembershipId: homeroomMembershipId ?? null,
        })
        .expect(201)
    ).body.id as string;
  const enroll = (classId: string, person: Person, as = admin) =>
    call('post', `/class-groups/${classId}/enrollments`, as).send({
      studentIds: [person.personId],
    });
  const membershipOf = async ({ personId }: Person) =>
    (await prisma.schoolMembership.findFirstOrThrow({ where: { personId } }))
      .id;

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    otherSchoolId = await createSchool('B maktab');
    admin = await signIn('Admin', 'SCHOOL_ADMIN');
  });

  it('maktab tizim rollari bilan ochiladi, parallel so‘rov ularni takrorlamaydi', async () => {
    const other = await signIn('Boshqa');
    await Promise.all(
      (['TEACHER', 'DIRECTOR', 'STUDENT'] as const).map((code) =>
        app.get(MembershipsService).open(other.personId, otherSchoolId, code),
      ),
    );
    expect(
      await prisma.schoolRole.count({ where: { schoolId: otherSchoolId } }),
    ).toBe(14);

    const list = await roles();
    expect(list).toHaveLength(14);
    const director = await role('DIRECTOR');
    expect(await role('SCHOOL_ADMIN')).toMatchObject({
      superiorIds: [],
      memberCount: 1,
      editable: false,
      assignable: false,
    });
    expect(await role('PRIMARY_HEAD')).toMatchObject({
      superiorIds: [director.id],
      gradeFrom: 1,
      gradeTo: 4,
      editable: true,
      assignable: true,
    });
    expect(await role('STUDENT')).toMatchObject({
      editable: false,
      assignable: true,
    });
    expect((await role('HOMEROOM_TEACHER')).assignable).toBe(false);
  });

  it('administrator rol qo‘shadi, huquq beradi va cheklaydi: odamda darhol o‘zgaradi', async () => {
    const created = await create('HEAD_OF_STUDENTS', {
      name: '  Bosh   psixolog ',
    });
    expect(created.status).toBe(201);
    const helen = await signIn('Psixolog');
    const given = await give(helen, 'Bosh psixolog');
    expect(given.status).toBe(201);
    expect(given.body.roles[0]).toMatchObject({
      roleCode: 'CUSTOM',
      name: 'Bosh psixolog',
      canEnd: true,
    });
    const { body } = await call('get', '/workspace', helen).expect(200);
    expect(body).toMatchObject({
      roles: ['Bosh psixolog'],
      permissions: ['STUDENTS_VIEW'],
    });
    await call('get', '/members?group=students', helen).expect(200);
    await call('get', '/members?group=staff', helen).expect(403);
    await call('get', '/statistics', helen).expect(403);

    // Boshqarish huquqi ko‘rishni o‘zi bilan olib keladi.
    expect(
      (await change('Bosh psixolog', { permissions: ['STAFF_ASSIGN'] })).status,
    ).toBe(200);
    expect(await permissions(helen)).toEqual(['STAFF_VIEW', 'STAFF_ASSIGN']);
    await call('get', '/members?group=students', helen).expect(403);

    const history = await prisma.activityEvent.findMany({
      where: { personId: admin.personId, action: { startsWith: 'ROLE_' } },
      orderBy: { createdAt: 'asc' },
    });
    expect(history.map(({ action, details }) => [action, details])).toEqual([
      ['ROLE_CREATED', ['Bosh psixolog']],
      ['ROLE_ASSIGNED', ['Bosh psixolog']],
      ['ROLE_CHANGED', ['Bosh psixolog']],
    ]);
  });

  it('tizim rolining huquqi ham o‘zgaradi, nomi qoladi; o‘zgarmas rollarga tegilmaydi', async () => {
    const teacher = await signIn('Ustoz', 'TEACHER');
    const changed = await change('TEACHER', {
      name: 'Pedagog',
      permissions: ['CLASSES_VIEW', 'STATISTICS_VIEW'],
    });
    expect(changed.status).toBe(200);
    expect((await role('TEACHER')).name).toBeNull();
    expect(await permissions(teacher)).toEqual([
      'CLASSES_VIEW',
      'STATISTICS_VIEW',
    ]);
    const top = [(await role('SCHOOL_ADMIN')).id];
    for (const code of ['SCHOOL_ADMIN', 'STUDENT', 'PARENT']) {
      const { status, body } = await change(code, {
        superiorIds: top,
        permissions: [],
      });
      expect([status, body.code]).toEqual([403, 'ROLE_TOO_HIGH']);
    }
    const { body } = await call(
      'delete',
      `/roles/${(await role('TEACHER')).id}`,
    ).expect(409);
    expect(body.code).toBe('SYSTEM_ROLE');
  });

  it('noto‘g‘ri kiritish: nom, doira, bo‘ysunish va halqa', async () => {
    const cases: [object, number, string?][] = [
      [{ name: 'x' }, 400],
      [{ superiorIds: [] }, 400],
      [{ permissions: ['HAMMASI'] }, 400],
      [{ gradeFrom: 0, gradeTo: 4 }, 400],
      [{ name: null }, 409, 'ROLE_NAME_REQUIRED'],
      [{ name: 'TEACHER' }, 409, 'ROLE_EXISTS'],
      [{ gradeFrom: 5, gradeTo: 4 }, 409, 'ROLE_SCOPE_INVALID'],
      [{ gradeFrom: 5 }, 409, 'ROLE_SCOPE_INVALID'],
      [
        { gradeFrom: 1, gradeTo: 4, permissions: ['STATISTICS_VIEW'] },
        409,
        'ROLE_SCOPE_INVALID',
      ],
      [
        { superiorIds: [(await role('STUDENT')).id] },
        409,
        'ROLE_SUPERIOR_INVALID',
      ],
      [{ superiorIds: [crypto.randomUUID()] }, 409, 'ROLE_SUPERIOR_INVALID'],
    ];
    for (const [extra, status, code] of cases) {
      const res = await create('DIRECTOR', extra);
      expect([extra, res.status]).toEqual([extra, status]);
      if (code) expect(res.body.code).toBe(code);
    }

    expect((await create('DIRECTOR')).status).toBe(201);
    expect((await create('DIRECTOR', { name: 'PSIXOLOG' })).body.code).toBe(
      'ROLE_EXISTS',
    );
    const same = await Promise.all([
      create('DIRECTOR', { name: 'Navbatchi' }),
      create('DIRECTOR', { name: 'Navbatchi' }),
    ]);
    expect(same.map(({ status }) => status).toSorted()).toEqual([201, 409]);

    const psychologist = await role('Psixolog');
    const loop = await change('DIRECTOR', { superiorIds: [psychologist.id] });
    expect(loop.body.code).toBe('ROLE_SUPERIOR_INVALID');
    const self = await change('Psixolog', { superiorIds: [psychologist.id] });
    expect(self.body.code).toBe('ROLE_SUPERIOR_INVALID');
  });

  it('odami yoki bo‘ysunuvchisi bor rol o‘chirilmaydi, bo‘shagach o‘chadi va nomi bo‘shaydi', async () => {
    await create('DIRECTOR');
    const { id } = await role('Psixolog');
    const helen = await signIn('Psixolog');
    const { body: member } = await give(helen, 'Psixolog');
    expect((await call('delete', `/roles/${id}`).expect(409)).body.code).toBe(
      'ROLE_IN_USE',
    );
    await call('delete', `/memberships/${member.roles[0].id}`).expect(200);
    await create('Psixolog', { name: 'Yordamchi psixolog' });
    expect((await call('delete', `/roles/${id}`).expect(409)).body.code).toBe(
      'ROLE_HAS_SUBORDINATES',
    );
    await call(
      'delete',
      `/roles/${(await role('Yordamchi psixolog')).id}`,
    ).expect(200);
    const { body } = await call('delete', `/roles/${id}`).expect(200);
    expect(body.items).toHaveLength(14);
    await call('delete', `/roles/${id}`).expect(404);
    await call('post', '/memberships')
      .send({ publicId: helen.publicId, roleId: id })
      .expect(404);
    // Tugagan a’zolik tarixda qoladi, takror tugatish xato bermaydi.
    await call('delete', `/memberships/${member.roles[0].id}`).expect(200);
    expect((await create('DIRECTOR')).status).toBe(201);
  });

  it('o‘zida yo‘q huquqni bera olmaydi, yuqoridagi va yonidagi rolga tega olmaydi', async () => {
    await change('DIRECTOR', {
      permissions: [
        'STAFF_ASSIGN',
        'STUDENTS_VIEW',
        'CLASSES_VIEW',
        'GUARDIANS_VIEW',
        'ROLES_MANAGE',
      ],
    });
    const director = await signIn('Direktor', 'DIRECTOR');
    expect((await create('DIRECTOR', {}, director)).status).toBe(201);
    const refused = [
      await create(
        'DIRECTOR',
        { name: 'Darvozabon', permissions: ['GATE_OPEN'] },
        director,
      ),
      await create('SCHOOL_ADMIN', { name: 'Teng' }, director),
      await change('DIRECTOR', { permissions: ['STAFF_VIEW'] }, director),
      await change('Psixolog', { permissions: ['GATE_OPEN'] }, director),
      await change(
        'Psixolog',
        { superiorIds: [(await role('SCHOOL_ADMIN')).id] },
        director,
      ),
    ];
    for (const { status, body } of refused)
      expect([status, body.code]).toEqual([403, 'ROLE_TOO_HIGH']);

    // Mudirning direktorda yo‘q huquqi (CLASSES_MANAGE) o‘z joyida qoladi, lekin bu rolni u bera olmaydi.
    expect(
      (
        await change(
          'ACADEMIC_MANAGER',
          { permissions: ['CLASSES_MANAGE'] },
          director,
        )
      ).status,
    ).toBe(200);
    const person = await signIn('Shaxs');
    expect((await give(person, 'ACADEMIC_MANAGER', director)).status).toBe(403);
    expect((await give(person, 'DIRECTOR', director)).status).toBe(403);
    expect((await give(person, 'STUDENT', director)).status).toBe(403);
    expect((await give(person, 'TEACHER', director)).status).toBe(201);
    await call(
      'delete',
      `/memberships/${await membershipOf(director)}`,
      director,
    ).expect(403);
    const list = await roles(director);
    expect(
      list.filter(({ assignable }) => assignable).map(({ code }) => code),
    ).toEqual([
      'HEAD_OF_TEACHERS',
      'HEAD_OF_STUDENTS',
      'TEACHER',
      'ACCOUNTANT',
      'ADMISSION_OFFICER',
      'CUSTOM',
    ]);
  });

  it('boshlang‘ich sinflar mudiri faqat 1–4-sinflarni ko‘radi va boshqaradi', async () => {
    const head = await signIn('Mudir', 'PRIMARY_HEAD');
    const [junior, senior, free] = [
      await signIn('Kichik', 'STUDENT'),
      await signIn('Katta', 'STUDENT'),
      await signIn('Sinfsiz', 'STUDENT'),
    ];
    const third = await openClass(3);
    const ninth = await openClass(9);
    await enroll(third, junior).expect(200);
    await enroll(ninth, senior).expect(200);

    const { body: classes } = await call('get', '/class-groups', head).expect(
      200,
    );
    expect(classes.items.map(({ id }: { id: string }) => id)).toEqual([third]);
    expect(classes.items[0]).toMatchObject({
      canManage: true,
      canOpenStudents: true,
    });
    expect(classes.manageableGrades).toEqual([1, 2, 3, 4]);
    await call('get', `/class-groups/${ninth}`, head).expect(404);

    const { body: students } = await call(
      'get',
      '/members?group=students',
      head,
    ).expect(200);
    expect(
      students.items.map(({ fullName }: { fullName: string }) => fullName),
    ).toEqual(['Kichik']);
    await call('get', `/members/${junior.publicId}`, head).expect(200);
    await call('get', `/members/${senior.publicId}`, head).expect(404);

    const body = {
      grade: 5,
      name: 'B',
      capacity: 30,
      homeroomMembershipId: null,
    };
    const { body: refused } = await call('post', '/class-groups', head)
      .send(body)
      .expect(403);
    expect(refused.code).toBe('GRADE_OUT_OF_SCOPE');
    await call('put', `/class-groups/${third}`, head).send(body).expect(403);
    await call('post', '/class-groups', head)
      .send({ ...body, grade: 4 })
      .expect(201);

    const search = async (text: string) =>
      (
        await call(
          'get',
          `/class-groups/${third}/candidates?search=${text}`,
          head,
        ).expect(200)
      ).body.items.length;
    expect([await search('sinfsiz'), await search('katta')]).toEqual([1, 0]);
    expect((await enroll(third, senior, head).expect(403)).body.code).toBe(
      'STUDENT_OUT_OF_SCOPE',
    );
    await enroll(third, free, head).expect(200);
  });

  it('sinfga biriktirilgan o‘qituvchi o‘z sinfi o‘quvchilarini ko‘radi, ajratilgach ko‘rmaydi', async () => {
    const teacher = await signIn('Ustoz', 'TEACHER');
    const [mine, foreign] = [
      await signIn('Bola', 'STUDENT'),
      await signIn('Begona', 'STUDENT'),
    ];
    await call('get', '/members?group=students', teacher).expect(403);
    const own = await openClass(7, await membershipOf(teacher));
    const other = await openClass(8);
    await enroll(own, mine).expect(200);
    await enroll(other, foreign).expect(200);

    const { body } = await call('get', '/workspace', teacher).expect(200);
    expect(body.roles).toEqual(['TEACHER', 'HOMEROOM_TEACHER']);
    await call('get', `/members/${mine.publicId}`, teacher).expect(200);
    await call('get', `/members/${foreign.publicId}`, teacher).expect(404);
    const { body: classes } = await call(
      'get',
      '/class-groups',
      teacher,
    ).expect(200);
    expect(
      classes.items.map(
        (item: { canOpenStudents: boolean; canManage: boolean }) => [
          item.canOpenStudents,
          item.canManage,
        ],
      ),
    ).toEqual([
      [true, false],
      [false, false],
    ]);

    await call('put', `/class-groups/${own}`)
      .send({ grade: 7, name: 'A', capacity: 30, homeroomMembershipId: null })
      .expect(200);
    await call('get', `/members/${mine.publicId}`, teacher).expect(403);
  });

  it('faoliyat tarixi faqat pastdagi odamniki ochiladi', async () => {
    const director = await signIn('Direktor', 'DIRECTOR');
    const teacher = await signIn('Ustoz', 'TEACHER');
    const seen = (person: Person) =>
      call('get', `/members/${person.publicId}/activity`, director);
    await seen(teacher).expect(200);
    await seen(director).expect(200);
    expect((await seen(admin).expect(403)).body.code).toBe('ROLE_NOT_ALLOWED');
    const profile = await call('get', `/members/${admin.publicId}`, director);
    expect(profile.body.canSeeActivity).toBe(false);
  });

  it('bo‘lim faqat huquqi borga ochiq, boshqa maktab roliga yo‘l yo‘q', async () => {
    const teacher = await signIn('Ustoz', 'TEACHER');
    const stranger = await signIn('Begona', 'SCHOOL_ADMIN', otherSchoolId);
    await call('get', '/roles', teacher).expect(403);
    await call('get', '/roles', stranger).expect(403);
    const { id } = await role('TEACHER');
    await call('put', `/roles/${id}`, stranger, otherSchoolId)
      .send(await dto('DIRECTOR'))
      .expect(404);
    await call('post', '/memberships', stranger, otherSchoolId)
      .send({ publicId: teacher.publicId, roleId: id })
      .expect(404);
    await request(app.getHttpServer())
      .get(`/schools/${schoolId}/roles`)
      .expect(401);
  });
});
