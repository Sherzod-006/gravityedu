import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { today } from '../src/common/calendar.js';
import { MembershipsService } from '../src/modules/people/memberships.service.js';
import type { SystemRoleCode } from '../src/modules/people/roles.js';
import { SchoolRolesService } from '../src/modules/people/school-roles.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

interface Person {
  personId: string;
  publicId: string;
  cookie: string;
}

const day = (offset: number) =>
  new Date(today().getTime() + offset * 86_400_000);

describe('Maktab odamlari va statistika (e2e)', () => {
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
    method: 'get' | 'post' | 'delete',
    path: string,
    as = admin,
    school = schoolId,
  ) =>
    request(app.getHttpServer())
      [method](`/schools/${school}${path}`)
      .set('Cookie', as.cookie);
  const roleId = (code: SystemRoleCode, school = schoolId) =>
    app.get(SchoolRolesService).idOf(school, code);
  const assign = async (person: Person, code: SystemRoleCode, as = admin) => {
    const id = await roleId(code);
    return call('post', '/memberships', as).send({
      publicId: person.publicId,
      roleId: id,
    });
  };

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    otherSchoolId = await createSchool('B maktab');
    admin = await register('Admin');
    await join(admin, 'SCHOOL_ADMIN');
  });

  it('ID orqali rol beradi: odamda kabinet ochiladi, takror so‘rov yangi yozuv ochmaydi', async () => {
    const teacher = await register('Ustoz');
    const found = await call('get', `/people/${teacher.publicId}`).expect(200);
    expect(found.body).toEqual({
      id: teacher.personId,
      publicId: teacher.publicId,
      fullName: 'Ustoz',
      photoUrl: null,
      roles: [],
    });

    const results = await Promise.all([
      assign(teacher, 'TEACHER'),
      assign(teacher, 'TEACHER'),
    ]);
    for (const { status, body } of results) {
      expect(status).toBe(201);
      expect(body.roles).toEqual([
        {
          id: expect.any(String),
          roleId: await roleId('TEACHER'),
          roleCode: 'TEACHER',
          name: null,
          canEnd: true,
          startsOn: today().toISOString().slice(0, 10),
        },
      ]);
    }
    expect(
      await prisma.schoolMembership.count({
        where: { personId: teacher.personId },
      }),
    ).toBe(1);
    await call('get', '/workspace', teacher).expect(200);
  });

  it('rolni bekor qiladi: kabinet yopiladi, tarix qoladi, qayta berish mumkin', async () => {
    const teacher = await register('Ustoz');
    const [{ id }] = (await assign(teacher, 'TEACHER')).body.roles;
    await call('delete', `/memberships/${id}`, admin, otherSchoolId).expect(
      403,
    );
    for (let i = 0; i < 2; i += 1)
      await call('delete', `/memberships/${id}`).expect(200);
    await call('get', '/workspace', teacher).expect(403);
    expect(
      await prisma.schoolMembership.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({
      status: 'ENDED',
      endsOn: today(),
    });
    expect((await assign(teacher, 'TEACHER')).status).toBe(201);
    expect(
      await prisma.schoolMembership.count({
        where: { personId: teacher.personId },
      }),
    ).toBe(2);

    // Muddati o‘tgan, lekin yopilmagan yozuv yangi rolga xalaqit bermaydi.
    await prisma.schoolMembership.updateMany({
      where: { personId: teacher.personId, status: 'ACTIVE' },
      data: { startsOn: day(-9), endsOn: day(-1) },
    });
    expect((await assign(teacher, 'TEACHER')).status).toBe(201);
    await call('get', '/workspace', teacher).expect(200);
  });

  it('administrator va ota-ona rolini bermaydi, administratorni o‘chirmaydi', async () => {
    const person = await register('Shaxs');
    for (const role of ['SCHOOL_ADMIN', 'PARENT', 'HOMEROOM_TEACHER'] as const)
      expect((await assign(person, role)).body.code).toBe(
        'ROLE_NOT_ASSIGNABLE',
      );
    const { id } = await prisma.schoolMembership.findFirstOrThrow();
    const { body } = await call('delete', `/memberships/${id}`).expect(403);
    expect(body.code).toBe('ROLE_NOT_ASSIGNABLE');
    await call('get', '/workspace').expect(200);
  });

  it('noto‘g‘ri va mavjud bo‘lmagan qiymatlar', async () => {
    const missing = await call('get', '/people/99999999').expect(404);
    expect(missing.body.code).toBe('PERSON_NOT_FOUND');
    await call('get', '/people/abc').expect(404);
    await call('post', '/memberships')
      .send({ publicId: '99999999', roleId: await roleId('TEACHER') })
      .expect(404);
    await call('post', '/memberships')
      .send({ publicId: '12', roleId: await roleId('TEACHER') })
      .expect(400);
    await call('delete', `/memberships/${crypto.randomUUID()}`).expect(404);
    await call('get', '/members').expect(400);
    // Boshqa maktabdagi yozuv shu maktab orqali ko‘rinmaydi va o‘zgarmaydi.
    const stranger = await register('Begona');
    await join(stranger, 'TEACHER', otherSchoolId);
    const { id } = await prisma.schoolMembership.findFirstOrThrow({
      where: { personId: stranger.personId },
    });
    await call('delete', `/memberships/${id}`).expect(404);
    expect(
      (await call('get', `/people/${stranger.publicId}`)).body.roles,
    ).toEqual([]);
  });

  it('ruxsat: direktor ko‘radi, o‘qituvchi va begona ko‘rmaydi', async () => {
    const director = await register('Direktor');
    const teacher = await register('Ustoz');
    const stranger = await register('Begona');
    await join(director, 'DIRECTOR');
    await join(teacher, 'TEACHER');
    await join(stranger, 'SCHOOL_ADMIN', otherSchoolId);
    const reads = ['/members?group=staff', '/statistics'];
    for (const path of reads) {
      await call('get', path, director).expect(200);
      expect((await call('get', path, teacher).expect(403)).body.code).toBe(
        'ROLE_NOT_ALLOWED',
      );
      expect((await call('get', path, stranger).expect(403)).body.code).toBe(
        'SCHOOL_ACCESS_DENIED',
      );
      await request(app.getHttpServer())
        .get(`/schools/${schoolId}${path}`)
        .expect(401);
    }
    for (const as of [director, teacher, stranger]) {
      expect((await assign(stranger, 'TEACHER', as)).status).toBe(403);
      await call('get', `/people/${teacher.publicId}`, as).expect(403);
    }
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 1]);
    const { body } = await request(app.getHttpServer())
      .put('/me/photo')
      .set('Cookie', teacher.cookie)
      .send({ photo: jpeg.toString('base64') })
      .expect(200);
    expect(body.user.photoUrl).toMatch(/^\/me\/photo/);
    const { photoUrl } = (await call('get', `/people/${teacher.publicId}`))
      .body;
    const shown = await request(app.getHttpServer())
      .get(photoUrl)
      .set('Cookie', director.cookie)
      .expect(200);
    expect(shown.body).toEqual(jpeg);
    await request(app.getHttpServer())
      .get(photoUrl)
      .set('Cookie', stranger.cookie)
      .expect(403);
  });

  it('ro‘yxat: guruh, qidiruv va sahifalash', async () => {
    const people = [];
    for (const name of ['Dilnoza', 'Bobur', 'Aziza'])
      people.push(await register(name));
    await join(people[0], 'TEACHER');
    await join(people[0], 'ACADEMIC_MANAGER');
    await join(people[1], 'ACCOUNTANT');
    await join(people[2], 'STUDENT');
    const list = async (query: string) =>
      (await call('get', `/members?${query}`).expect(200)).body;
    const names = ({ items }: { items: { fullName: string }[] }) =>
      items.map((item) => item.fullName);

    const staff = await list('group=staff');
    expect(names(staff)).toEqual(['Admin', 'Bobur', 'Dilnoza']);
    expect(staff.items[2].roles).toHaveLength(2);
    expect(names(await list('group=students'))).toEqual(['Aziza']);
    expect(names(await list('group=staff&search=dil'))).toEqual(['Dilnoza']);
    const id = people[1].publicId;
    expect(
      names(
        await list(`group=staff&search=${id.slice(0, 4)}%20${id.slice(4)}`),
      ),
    ).toEqual(['Bobur']);

    const first = await list('group=staff&limit=2');
    const second = await list(`group=staff&limit=2&cursor=${first.nextCursor}`);
    expect([...names(first), ...names(second)]).toEqual([
      'Admin',
      'Bobur',
      'Dilnoza',
    ]);
    expect(second.nextCursor).toBeNull();
  });

  it('statistika haqiqiy a’zoliklardan hisoblanadi', async () => {
    const add = async (
      fullName: string,
      roleCode: SystemRoleCode,
      startsOn: Date,
      extra: {
        status?: 'ACTIVE' | 'ENDED' | 'PENDING';
        endsOn?: Date;
        birthDate?: Date;
        region?: string;
      } = {},
    ) => {
      const { birthDate, region, ...membership } = extra;
      const person = await prisma.person.create({
        data: { fullName, birthDate, region },
      });
      await prisma.schoolMembership.create({
        data: {
          personId: person.id,
          schoolId,
          roleId: await roleId(roleCode),
          roleCode,
          startsOn,
          status: 'ACTIVE',
          ...membership,
        },
      });
      return person;
    };
    const born = (years: number) => {
      const date = today();
      date.setUTCFullYear(date.getUTCFullYear() - years);
      return date;
    };
    const old = day(-100);
    const dual = await add('Ustoz', 'TEACHER', day(-900), { region: 'NAVOI' });
    await prisma.schoolMembership.create({
      data: {
        personId: dual.id,
        schoolId,
        roleId: await roleId('DIRECTOR'),
        roleCode: 'DIRECTOR',
        startsOn: old,
        status: 'ACTIVE',
      },
    });
    await add('Bola 1', 'STUDENT', old, {
      birthDate: born(7),
      region: 'NAVOI',
    });
    await add('Bola 2', 'STUDENT', old, {
      birthDate: born(15),
      region: 'BUKHARA',
    });
    await add('Bola 3', 'STUDENT', day(0));
    await add('Ketgan', 'STUDENT', old, { status: 'ENDED', endsOn: day(0) });
    await add('Kutmoqda', 'STUDENT', old, { status: 'PENDING' });
    await add('Ona', 'PARENT', old);

    const { body } = await call('get', '/statistics').expect(200);
    expect(body.totals).toEqual({
      students: 3,
      teachers: 1,
      staff: 2,
      parents: 1,
    });
    expect(body.joinedThisMonth).toMatchObject({
      students: 1,
      teachers: 0,
      staff: 1,
    });
    expect(body.studentsPerTeacher).toBe('3.0');
    expect(body.composition).toEqual({
      students: 3,
      teachers: 1,
      otherStaff: 1,
      parents: 1,
    });
    expect(body.trend).toHaveLength(12);
    expect(body.trend.at(-1)).toMatchObject({
      ...body.totals,
      month: today().toISOString().slice(0, 7),
    });
    // Bugun ketgan o‘quvchi o‘tgan oy oxirida hali bor edi.
    expect(body.trend.at(-2)).toMatchObject({
      students: 3,
      teachers: 1,
      staff: 1,
    });
    expect(body.trend[0]).toMatchObject({ students: 0, teachers: 1 });
    expect(body.roleChanges.at(-1)).toMatchObject({ opened: 2, ended: 1 });
    expect(body.studentAges).toEqual([
      { band: '0-6', count: 0 },
      { band: '7-10', count: 1 },
      { band: '11-14', count: 0 },
      { band: '15-18', count: 1 },
      { band: '19+', count: 0 },
    ]);
    expect(body.regions).toEqual([
      { region: 'NAVOI', count: 2 },
      { region: 'BUKHARA', count: 1 },
    ]);
    expect(body.unknown).toEqual({ studentAges: 1, regions: 3 });
    expect(body.longestServing[0]).toMatchObject({
      fullName: 'Ustoz',
      days: 900,
      photoUrl: null,
    });

    const empty = await createSchool('Bo‘sh');
    await join(admin, 'SCHOOL_ADMIN', empty);
    const { body: blank } = await call(
      'get',
      '/statistics',
      admin,
      empty,
    ).expect(200);
    expect(blank).toMatchObject({
      studentsPerTeacher: null,
      regions: [],
      totals: { students: 0, staff: 1 },
    });
  });
});
