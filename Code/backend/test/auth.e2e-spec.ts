import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanDatabase } from './support/clean-database.js';

const USER = {
  fullName: 'Sinov Shaxs',
  email: 'sinov@example.com',
  password: 'sinov-parol',
};

describe('Kirish (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await cleanDatabase(prisma);
  });

  afterAll(async () => {
    await app?.close();
  });

  const post = (path: string, body: object = {}) =>
    request(app.getHttpServer()).post(path).send(body);
  const session = async (cookie = '') => {
    const { body } = await request(app.getHttpServer())
      .get('/auth/session')
      .set('Cookie', cookie)
      .expect(200);
    return body.user;
  };
  const cookieOf = (res: request.Response) =>
    (res.get('Set-Cookie') ?? [])[0].split(';')[0];

  it('ro‘yxatdan o‘tkazadi va sessiya ochadi', async () => {
    const res = await post('/auth/register', {
      ...USER,
      fullName: '  Sinov Shaxs ',
      email: ' Sinov@Example.com',
    }).expect(201);
    expect(res.body.user).toEqual({
      personId: expect.any(String),
      fullName: USER.fullName,
      email: USER.email,
      publicId: expect.stringMatching(/^[1-9]\d{7}$/),
      photoUrl: null,
      birthDate: null,
      phone: null,
      region: null,
      district: null,
      address: null,
    });
    expect(res.get('Set-Cookie')?.[0]).toMatch(/HttpOnly.*SameSite=Lax/);
    expect(await session(cookieOf(res))).toEqual(res.body.user);

    const account = await prisma.account.findFirstOrThrow({
      include: { sessions: true },
    });
    expect(account.passwordHash).not.toContain(USER.password);
    expect(cookieOf(res)).not.toContain(account.sessions[0].tokenHash);
  });

  it('parallel takroriy ro‘yxatdan o‘tishda bitta hisob ochadi', async () => {
    const results = await Promise.all([
      post('/auth/register', USER),
      post('/auth/register', { ...USER, email: 'SINOV@example.com' }),
    ]);
    expect(results.map((r) => r.status).toSorted()).toEqual([201, 409]);
    const conflict = results.find((r) => r.status === 409);
    expect(conflict?.body.code).toBe('EMAIL_TAKEN');
    expect(conflict?.body.fieldErrors.email).toHaveLength(1);
    // Rad etilgan so‘rovdan egasiz shaxs qolmaydi.
    expect(await prisma.person.count()).toBe(1);
  });

  it('noto‘g‘ri kirishni maydonlar bo‘yicha qaytaradi', async () => {
    const { body } = await post('/auth/register', {
      fullName: ' ',
      email: 'xato',
      password: 'qisqa',
    }).expect(400);
    expect(Object.keys(body.fieldErrors).toSorted()).toEqual([
      'email',
      'fullName',
      'password',
    ]);
    await post('/auth/login', { email: { a: 1 }, password: 1 }).expect(400);
  });

  it('noto‘g‘ri parol va yo‘q hisob bir xil javob beradi', async () => {
    await post('/auth/register', USER).expect(201);
    const wrong = await post('/auth/login', {
      email: USER.email,
      password: 'boshqa-parol',
    }).expect(401);
    const missing = await post('/auth/login', {
      email: 'yoq@example.com',
      password: USER.password,
    }).expect(401);
    expect(wrong.body.code).toBe('INVALID_CREDENTIALS');
    expect(missing.body).toEqual(wrong.body);
    expect(wrong.get('Set-Cookie')).toBeUndefined();
  });

  it('chiqish faqat shu qurilma sessiyasini yopadi', async () => {
    const first = cookieOf(await post('/auth/register', USER));
    const second = cookieOf(
      await post('/auth/login', {
        email: 'SINOV@example.com',
        password: USER.password,
      }).expect(200),
    );
    await post('/auth/logout').set('Cookie', first).expect(200);
    expect(await session(first)).toBeNull();
    expect(await session(second)).not.toBeNull();
    await post('/auth/logout').expect(200);
  });

  it('muddati o‘tgan yoki soxta sessiya qabul qilinmaydi', async () => {
    const cookie = cookieOf(await post('/auth/register', USER));
    await prisma.session.updateMany({ data: { expiresAt: new Date(0) } });
    expect(await session(cookie)).toBeNull();
    expect(await session('gravityedu_session=soxta')).toBeNull();
    expect(await session()).toBeNull();
  });

  it('faqat o‘z ismini o‘zgartiradi', async () => {
    const cookie = cookieOf(await post('/auth/register', USER));
    const other = cookieOf(
      await post('/auth/register', { ...USER, email: 'boshqa@example.com' }),
    );
    const patch = (body: object, as = cookie) =>
      request(app.getHttpServer()).patch('/me').set('Cookie', as).send(body);

    const { body } = await patch({ fullName: ' Yangi Ism ' }).expect(200);
    expect(body.user.fullName).toBe('Yangi Ism');
    expect((await session(cookie)).fullName).toBe('Yangi Ism');
    expect((await session(other)).fullName).toBe(USER.fullName);

    await patch({ fullName: ' ' }).expect(400);
    await patch({ fullName: 'A', email: 'x@example.com' }).expect(400);
    await patch({ fullName: 'A' }, '').expect(401);
  });

  it('parolni almashtiradi va boshqa qurilmalardan chiqaradi', async () => {
    const first = cookieOf(await post('/auth/register', USER));
    const login = (password: string) =>
      post('/auth/login', { email: USER.email, password });
    const second = cookieOf(await login(USER.password).expect(200));
    const change = (
      currentPassword: string,
      newPassword: string,
      cookie = first,
    ) =>
      post('/me/password', { currentPassword, newPassword }).set(
        'Cookie',
        cookie,
      );

    const wrong = await change('xato-parol', 'yangi-parol').expect(400);
    expect(wrong.body.code).toBe('WRONG_PASSWORD');
    expect(wrong.body.fieldErrors.currentPassword).toHaveLength(1);
    await change(USER.password, 'qisqa').expect(400);
    await change(USER.password, 'yangi-parol', '').expect(401);
    expect(await session(second)).not.toBeNull();

    await change(USER.password, 'yangi-parol').expect(200);
    expect(await session(first)).not.toBeNull();
    expect(await session(second)).toBeNull();
    await login(USER.password).expect(401);
    await login('yangi-parol').expect(200);
  });

  it('emailni parol bilan almashtiradi', async () => {
    const cookie = cookieOf(await post('/auth/register', USER));
    await post('/auth/register', { ...USER, email: 'band@example.com' });
    const change = (email: string, currentPassword = USER.password) =>
      post('/me/email', { email, currentPassword }).set('Cookie', cookie);

    const wrong = await change('yangi@example.com', 'xato-parol').expect(400);
    expect(wrong.body.code).toBe('WRONG_PASSWORD');
    const taken = await change('Band@example.com').expect(409);
    expect(taken.body.code).toBe('EMAIL_TAKEN');
    await change('xato').expect(400);
    expect((await session(cookie)).email).toBe(USER.email);

    const { body } = await change(' Yangi@Example.com ').expect(200);
    expect(body.user.email).toBe('yangi@example.com');
    const login = { password: USER.password };
    await post('/auth/login', { ...login, email: USER.email }).expect(401);
    await post('/auth/login', { ...login, email: body.user.email }).expect(200);
  });

  it('seanslarni ko‘rsatadi va faqat o‘zinikini yopadi', async () => {
    const first = cookieOf(await post('/auth/register', USER));
    const enter = async () =>
      cookieOf(
        await post('/auth/login', {
          email: USER.email,
          password: USER.password,
        }),
      );
    const second = await enter();
    const third = await enter();
    const other = cookieOf(
      await post('/auth/register', { ...USER, email: 'boshqa@example.com' }),
    );
    const list = async (cookie: string) =>
      (
        await request(app.getHttpServer())
          .get('/me/sessions')
          .set('Cookie', cookie)
          .expect(200)
      ).body.items;
    const close = (path: string, cookie = first) =>
      request(app.getHttpServer())
        .delete(`/me/sessions${path}`)
        .set('Cookie', cookie);

    const mine = await list(first);
    expect(mine.map((item: { current: boolean }) => item.current)).toEqual([
      false,
      false,
      true,
    ]);
    expect(Object.keys(mine[0]).toSorted()).toEqual([
      'createdAt',
      'current',
      'id',
    ]);

    // Begona, joriy va noto‘g‘ri `id` hech narsani yopmaydi.
    await close(`/${mine[0].id}`, other).expect(200);
    await close(`/${mine[2].id}`).expect(200);
    await close('/xato').expect(400);
    expect(await list(first)).toHaveLength(3);

    const { body } = await close(`/${mine[0].id}`).expect(200);
    expect(body.items).toHaveLength(2);
    expect(await session(third)).toBeNull();
    expect(await session(second)).not.toBeNull();

    await close('').expect(200);
    expect(await session(second)).toBeNull();
    expect(await session(first)).not.toBeNull();
    expect(await session(other)).not.toBeNull();
    await close('', '').expect(401);
  });

  it('profil rasmini saqlaydi, almashtiradi va o‘chiradi', async () => {
    const cookie = cookieOf(await post('/auth/register', USER));
    const other = cookieOf(
      await post('/auth/register', { ...USER, email: 'boshqa@example.com' }),
    );
    const jpeg = (tail: string) =>
      Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from(tail)]);
    const put = (photo: unknown, as = cookie) =>
      request(app.getHttpServer())
        .put('/me/photo')
        .set('Cookie', as)
        .send({ photo });
    const get = (as = cookie) =>
      request(app.getHttpServer()).get('/me/photo').set('Cookie', as);

    await get().expect(404);
    await put(jpeg('a').toString('base64'), '').expect(401);
    for (const bad of [undefined, 'base64 emas', 'A'.repeat(90_004)])
      await put(bad).expect(400);
    const svg = await put(
      Buffer.from('<svg onload="alert(1)"/>').toString('base64'),
    ).expect(400);
    expect(svg.body.code).toBe('INVALID_PHOTO');

    const first = await put(jpeg('birinchi').toString('base64')).expect(200);
    expect(first.body.user.photoUrl).toMatch(/^\/me\/photo\?v=\d+$/);
    expect(await session(cookie)).toEqual(first.body.user);
    await put(jpeg('ikkinchi').toString('base64')).expect(200);
    const shown = await get()
      .expect(200)
      .expect('Content-Type', 'image/jpeg')
      .expect('X-Content-Type-Options', 'nosniff');
    expect(shown.body).toEqual(jpeg('ikkinchi'));
    await get()
      .set('If-None-Match', shown.get('ETag') ?? '')
      .expect(304);

    // Har kim faqat o‘z rasmini ko‘radi va o‘chiradi.
    await get('').expect(401);
    await get(other).expect(404);
    await request(app.getHttpServer())
      .delete('/me/photo')
      .set('Cookie', other)
      .expect(200);
    await get().expect(200);
    for (let i = 0; i < 2; i += 1) {
      const { body } = await request(app.getHttpServer())
        .delete('/me/photo')
        .set('Cookie', cookie)
        .expect(200);
      expect(body.user.photoUrl).toBeNull();
    }
    await get().expect(404);
  });

  it('har shaxs o‘z ID raqamini oladi va u o‘zgarmaydi', async () => {
    const people = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        post('/auth/register', { ...USER, email: `id${i}@example.com` }),
      ),
    );
    const ids = people.map(({ body }) => body.user.publicId);
    expect(new Set(ids).size).toBe(5);
    const cookie = cookieOf(people[0]);
    await request(app.getHttpServer())
      .patch('/me')
      .set('Cookie', cookie)
      .send({ fullName: 'A', publicId: '10000000' })
      .expect(400);
    expect((await session(cookie)).publicId).toBe(ids[0]);
  });

  it('shaxsiy ma’lumotlarni saqlaydi, tekshiradi va tozalaydi', async () => {
    const cookie = cookieOf(await post('/auth/register', USER));
    const details = {
      birthDate: '1990-02-28',
      phone: '+998901234567',
      region: 'SAMARKAND',
      district: 'Urgut',
      address: 'Namuna ko‘chasi, 1',
    };
    const put = (body: object, as = cookie) =>
      request(app.getHttpServer())
        .put('/me/details')
        .set('Cookie', as)
        .send(body);

    await put(details, '').expect(401);
    const { body } = await put({ ...details, district: ' Urgut ' }).expect(200);
    expect(body.user).toMatchObject(details);
    expect(await session(cookie)).toEqual(body.user);

    for (const bad of [
      { birthDate: '1990-02-30' },
      { birthDate: '2999-01-01' },
      { birthDate: '1800-01-01' },
      { phone: '90 123' },
      { region: 'PARIS' },
      { address: 'a'.repeat(301) },
      { address: undefined },
    ]) {
      const res = await put({ ...details, ...bad }).expect(400);
      expect(Object.keys(res.body.fieldErrors)).toEqual(Object.keys(bad));
    }
    expect(await session(cookie)).toMatchObject(details);

    const empty = {
      birthDate: null,
      phone: '',
      region: null,
      district: ' ',
      address: null,
    };
    const cleared = await put(empty).expect(200);
    expect(cleared.body.user).toMatchObject({
      birthDate: null,
      phone: null,
      region: null,
      district: null,
      address: null,
    });
  });
});
