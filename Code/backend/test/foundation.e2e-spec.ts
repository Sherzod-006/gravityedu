import {
  Body,
  Controller,
  Get,
  INestApplication,
  Post,
  Query,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { IsString } from 'class-validator';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { ListQueryDto } from '../src/common/pagination/pagination.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

class SampleDto {
  @IsString({ message: 'Nomini kiriting.' })
  name: string;
}

@Controller('sample')
class SampleController {
  @Get()
  list(@Query() query: ListQueryDto) {
    return query;
  }

  @Get('crash')
  crash() {
    throw new Error('maxfiy tafsilot');
  }

  @Post()
  create(@Body() dto: SampleDto) {
    return dto;
  }
}

describe('Texnik poydevor (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [SampleController],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('test bazasiga ulanadi, ishchi bazaga emas', async () => {
    const rows = await app.get(PrismaService).$queryRaw<
      { name: string }[]
    >`SELECT current_database()::text AS name`;
    expect(rows[0].name).toMatch(/_test$/);
  });

  it('GET /health bazani tekshiradi', () =>
    request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' }));

  it('baza ishlamasa 503 qaytaradi', async () => {
    const spy = vi
      .spyOn(app.get(PrismaService), '$queryRaw')
      .mockRejectedValueOnce(new Error('down'));
    const { body } = await request(app.getHttpServer())
      .get('/health')
      .expect(503);
    expect(body.code).toBe('DATABASE_UNAVAILABLE');
    spy.mockRestore();
  });

  it('noma’lum yo‘l uchun yagona xato shakli', () =>
    request(app.getHttpServer()).get('/yoq').expect(404, {
      code: 'NOT_FOUND',
      message: 'Ma’lumot topilmadi.',
      fieldErrors: {},
    }));

  it('maydon xatolarini qaytaradi va ortiqcha maydonni rad etadi', () =>
    request(app.getHttpServer())
      .post('/sample')
      .send({ extra: 1 })
      .expect(400, {
        code: 'VALIDATION_FAILED',
        message: 'Kiritilgan ma’lumotlarni tekshiring.',
        fieldErrors: {
          extra: ['Noma’lum maydon.'],
          name: ['Nomini kiriting.'],
        },
      }));

  it('buzilgan JSON uchun 400', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/sample')
      .set('content-type', 'application/json')
      .send('{"name":')
      .expect(400);
    expect(body.code).toBe('BAD_REQUEST');
  });

  it('kutilmagan xato tafsilotini yashiradi', async () => {
    const res = await request(app.getHttpServer())
      .get('/sample/crash')
      .expect(500);
    expect(res.body.code).toBe('INTERNAL_ERROR');
    expect(res.text).not.toContain('maxfiy');
  });

  it('limit standart qiymati va chegarasi', async () => {
    await request(app.getHttpServer())
      .get('/sample')
      .expect(200, { limit: 20 });
    await request(app.getHttpServer())
      .get('/sample?limit=5')
      .expect(200, { limit: 5 });
    await request(app.getHttpServer()).get('/sample?limit=101').expect(400);
    await request(app.getHttpServer()).get('/sample?cursor=abc').expect(400);
  });
});
