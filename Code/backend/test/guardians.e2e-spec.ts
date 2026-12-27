import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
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

describe('Ota-ona va farzand (e2e)', () => {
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
  const call = (as: Person, method: 'get' | 'post' | 'delete', path: string) =>
    request(app.getHttpServer())[method](path).set('Cookie', as.cookie);
  const ask = (as = parent, to = child) =>
    call(as, 'post', '/me/children').send({
      publicId: to.publicId,
      relationship: 'MOTHER',
    });
  const add = (to = parent, as = child) =>
    call(as, 'post', '/me/guardians').send({
      publicId: to.publicId,
      relationship: 'FATHER',
    });
  const children = async (as = parent) =>
    (await call(as, 'get', '/me/children').expect(200)).body.items;
  const guardians = async (as = child) =>
    (await call(as, 'get', '/me/guardians').expect(200)).body.items;
  const reject = (id: string, reason: unknown = 'Bu odamni tanimayman') =>
    call(child, 'post', `/me/guardians/${id}/reject`).send({ reason });
  const schoolLinks = (as: Person, query = '', school = schoolId) =>
    call(as, 'get', `/schools/${school}/guardian-links${query}`);

  beforeEach(async () => {
    await cleanDatabase(prisma);
    schoolId = await createSchool('A maktab');
    parent = await register('Ona');
    child = await staff('Bola', 'STUDENT');
  });

  it('so‘rov qabul qilinguncha farzand ma’lumoti ko‘rinmaydi', async () => {
    const sent = await ask().expect(201);
    expect(sent.body.items).toEqual([
      expect.objectContaining({
        status: 'PENDING',
        publicId: child.publicId,
        child: null,
      }),
    ]);
    await ask().expect(201); // Takror yangi so‘rov ochmaydi.
    expect(JSON.stringify(await children())).not.toContain('Bola');
    const activity = await call(parent, 'get', '/me/activity').expect(200);
    expect(JSON.stringify(activity.body)).not.toContain('Bola');

    const [incoming, ...rest] = await guardians();
    expect(rest).toEqual([]);
    expect(incoming).toMatchObject({
      status: 'PENDING',
      relationship: 'MOTHER',
      fullName: 'Ona Sinov',
      publicId: parent.publicId,
    });

    const admin = await staff('Admin', 'SCHOOL_ADMIN');
    await call(admin, 'post', `/schools/${schoolId}/gate-passages`)
      .send({ code: child.publicId })
      .expect(200);
    const accept = `/me/guardians/${incoming.id}/accept`;
    await call(parent, 'post', accept).expect(404);
    await call(child, 'post', accept).expect(200);
    await call(child, 'post', accept).expect(200);
    await reject(incoming.id).expect(409);

    expect(await children()).toEqual([
      expect.objectContaining({
        status: 'ACTIVE',
        child: {
          fullName: 'Bola Sinov',
          photoUrl: null,
          hasAccount: true,
          pendingGuardians: 0,
          schools: ['A maktab'],
          presence: expect.objectContaining({ present: true }),
          passages: [expect.objectContaining({ direction: 'IN' })],
        },
      }),
    ]);
    expect(
      await prisma.activityEvent.count({
        where: { action: 'GUARDIAN_ACCEPTED' },
      }),
    ).toBe(1);
  });

  it('rad etishga sabab shart, uni faqat yuqoridagilar ko‘radi', async () => {
    await ask().expect(201);
    const [{ id }] = await guardians();
    const invalid = await reject(id, '  ').expect(400);
    expect(invalid.body.fieldErrors.reason).toHaveLength(1);
    await reject(id).expect(200);
    await reject(id).expect(200);
    expect(await guardians()).toEqual([]);

    // Ota-ona sababni ham, ismni ham ko‘rmaydi va qayta so‘ray olmaydi.
    const [mine] = await children();
    expect(mine).toMatchObject({ status: 'REJECTED', child: null });
    expect(JSON.stringify(mine)).not.toMatch(/tanimayman|Bola/);
    const again = await ask().expect(409);
    expect(again.body.code).toBe('GUARDIAN_REQUEST_REJECTED');
    await call(parent, 'delete', `/me/children/${id}`).expect(200);
    await ask().expect(409);

    for (const role of ['TEACHER', 'ACCOUNTANT', 'DIRECTOR'] as const) {
      const viewer = await staff(role, role);
      const { body } = await schoolLinks(viewer).expect(200);
      expect(body.items[0]).toMatchObject({
        rejectionReason: 'Bu odamni tanimayman',
        reasonHidden: false,
        student: { fullName: 'Bola Sinov' },
      });
    }
    await schoolLinks(child).expect(403);
    await schoolLinks(parent).expect(403);

    // So‘ragan odam shu maktabda ishlasa ham, o‘ziga tegishli sabab yopiq.
    await join(parent, 'TEACHER');
    const own = await schoolLinks(parent).expect(200);
    expect(own.body.items[0]).toMatchObject({
      rejectionReason: null,
      reasonHidden: true,
    });
    expect(JSON.stringify(own.body)).not.toContain('tanimayman');

    // O‘quvchi ayni paytda xodim bo‘lsa, tengdoshi ko‘rmaydi, yuqoridagi ko‘radi.
    await join(child, 'TEACHER');
    const peer = await staff('Tengdosh', 'TEACHER');
    const boss = await staff('Rahbar', 'DIRECTOR');
    expect((await schoolLinks(peer)).body.items[0].reasonHidden).toBe(true);
    expect((await schoolLinks(boss)).body.items[0].reasonHidden).toBe(false);
  });

  it('farzand o‘zi qo‘shadi: ota-onadan so‘ralmaydi', async () => {
    const lookup = await call(
      child,
      'get',
      `/me/guardians/candidates/${parent.publicId}`,
    ).expect(200);
    expect(lookup.body).toEqual({
      publicId: parent.publicId,
      shortName: 'Ona S.',
    });
    await add().expect(201);
    await add().expect(201);
    expect(await children()).toEqual([
      expect.objectContaining({ status: 'ACTIVE', relationship: 'FATHER' }),
    ]);
    // Ota-ona o‘zi uzadi, tarix qoladi.
    const [{ id }] = await children();
    const stranger = await register('Begona');
    await call(stranger, 'delete', `/me/children/${id}`).expect(404);
    await call(parent, 'delete', `/me/children/${id}`).expect(200);
    await call(parent, 'delete', `/me/children/${id}`).expect(200);
    expect(await children()).toEqual([]);
    expect(await prisma.guardianLink.count()).toBe(1);

    // Kutayotgan yoki rad etilgan so‘rovdan keyin ham farzand o‘zi qo‘sha oladi.
    await ask().expect(201);
    await add().expect(201);
    expect(await children()).toEqual([
      expect.objectContaining({ status: 'ACTIVE' }),
    ]);
  });

  it('noto‘g‘ri ID va rollar rad etiladi', async () => {
    const friend = await staff('Dost', 'STUDENT');
    const notStudent = await ask(parent, parent).expect(404);
    expect(notStudent.body.code).toBe('STUDENT_NOT_FOUND');
    const stranger = await register('Begona');
    const same = await ask(parent, stranger).expect(404);
    expect(same.body).toEqual(notStudent.body);
    expect((await ask(friend, child).expect(409)).body.code).toBe(
      'GUARDIAN_IS_STUDENT',
    );
    expect((await add(friend).expect(409)).body.code).toBe(
      'GUARDIAN_IS_STUDENT',
    );
    await add(child).expect(404);
    expect((await add(parent, stranger).expect(403)).body.code).toBe(
      'NOT_A_STUDENT',
    );
    await call(
      stranger,
      'get',
      `/me/guardians/candidates/${parent.publicId}`,
    ).expect(403);
    await call(parent, 'post', '/me/children')
      .send({ publicId: '12', relationship: 'UNCLE' })
      .expect(400);
    await request(app.getHttpServer()).get('/me/children').expect(401);
    expect(await prisma.guardianLink.count()).toBe(0);
  });

  it('parallel so‘rovlar bitta bog‘lanish ochadi, kutayotganlar soni cheklangan', async () => {
    await Promise.all([ask(), ask(), add(), add()]);
    expect(await prisma.guardianLink.count()).toBe(1);

    const mother = await register('Boshqa');
    const roleId = await app.get(SchoolRolesService).idOf(schoolId, 'STUDENT');
    for (let i = 0; i < 10; i += 1) {
      const { id } = await prisma.person.create({
        data: {
          fullName: `O‘quvchi ${i}`,
          memberships: {
            create: {
              schoolId,
              roleId,
              roleCode: 'STUDENT',
              status: 'ACTIVE',
              startsOn: new Date('2026-01-01'),
            },
          },
        },
      });
      const { publicId } = await prisma.person.findUniqueOrThrow({
        where: { id },
      });
      await ask(mother, { ...child, publicId }).expect(201);
    }
    expect((await ask(mother).expect(409)).body.code).toBe(
      'TOO_MANY_GUARDIAN_REQUESTS',
    );
  });

  it('administrator uzadi, boshqa maktab va boshqa rol qila olmaydi', async () => {
    const admin = await staff('Admin', 'SCHOOL_ADMIN');
    const teacher = await staff('Ustoz', 'TEACHER');
    const otherId = await createSchool('B maktab');
    const other = await staff('Boshqa', 'SCHOOL_ADMIN', otherId);
    await ask().expect(201);
    const [{ id }] = await guardians();
    await reject(id).expect(200);

    expect((await schoolLinks(other, '', otherId)).body.items).toEqual([]);
    await schoolLinks(other).expect(403);
    await call(
      other,
      'delete',
      `/schools/${otherId}/guardian-links/${id}`,
    ).expect(404);
    const path = `/schools/${schoolId}/guardian-links/${id}`;
    await call(teacher, 'delete', path).expect(403);

    for (const [search, count] of [
      ['bola', 1],
      ['ona', 1],
      [parent.publicId, 1],
      ['yo‘q', 0],
    ] as const) {
      const { body } = await schoolLinks(
        admin,
        `?search=${encodeURIComponent(search)}`,
      ).expect(200);
      expect(body.items).toHaveLength(count);
    }

    // Rad javobi yopilgach ota-ona qayta so‘ray oladi.
    await call(admin, 'delete', path).expect(200);
    await call(admin, 'delete', path).expect(200);
    await ask().expect(201);
    expect((await children())[0].status).toBe('PENDING');
    expect(
      await prisma.activityEvent.count({ where: { action: 'GUARDIAN_ENDED' } }),
    ).toBe(1);
  });
});
