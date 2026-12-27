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
import { LoginDto, RegisterDto, type SessionDto } from './auth.dto.js';
import { AuthService, type OpenedSession } from './auth.service.js';
import {
  clearSessionToken,
  readSessionToken,
  setSessionToken,
} from './session-cookie.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    return this.start(response, await this.auth.register(dto));
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    return this.start(response, await this.auth.login(dto));
  }

  @Post('logout')
  @HttpCode(200)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionDto> {
    await this.auth.logout(readSessionToken(request));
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
