import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ActivityService } from '../activity/activity.service.js';
import { LoginDto, RegisterDto, type SessionDto } from './auth.dto.js';
import { AuthService, type OpenedSession } from './auth.service.js';
import {
  clearSessionToken,
  readSessionToken,
  setSessionToken,
} from './session-cookie.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly activity: ActivityService,
  ) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    const opened = await this.auth.register(dto);
    await this.activity.record(opened.user.personId, 'SIGNED_UP');
    return this.start(response, opened);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    const opened = await this.auth.login(dto);
    await this.activity.record(opened.user.personId, 'SIGNED_IN');
    return this.start(response, opened);
  }

  @Post('logout')
  @HttpCode(200)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    const token = readSessionToken(request);
    const user = await this.auth.findUser(token);
    await this.auth.logout(token);
    if (user) await this.activity.record(user.personId, 'SIGNED_OUT');
    clearSessionToken(response);
    return { user: null };
  }

  /** Kirilmagan holat xato emas: `user` bo‘sh qaytadi. */
  @Get('session')
  @Header('Cache-Control', 'no-store')
  async session(@Req() request: Request): Promise<SessionDto> {
    return { user: await this.auth.findUser(readSessionToken(request)) };
  }

  private start(
    response: Response,
    { token, user }: OpenedSession,
  ): SessionDto {
    setSessionToken(response, token);
    return { user };
  }
}
