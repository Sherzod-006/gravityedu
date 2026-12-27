import {
  Body,
  Controller,
  HttpCode,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { PeopleService } from '../people/people.service.js';
import { AuthService } from './auth.service.js';
import { readSessionToken } from './session-cookie.js';
import {
  ChangePasswordDto,
  ProfileDto,
  type SessionDto,
  type UserDto,
} from './auth.dto.js';
import { CurrentUser, SessionGuard } from './session.guard.js';

/** Kirgan shaxs faqat o‘z profilini o‘zgartiradi: kimligi sessiyadan olinadi. */
@Controller('me')
@UseGuards(SessionGuard)
export class ProfileController {
  constructor(
    private readonly people: PeopleService,
    private readonly auth: AuthService,
  ) {}

  @Patch()
  async update(
    @CurrentUser() user: UserDto,
    @Body() dto: ProfileDto,
  ): Promise<SessionDto> {
    const { fullName } = await this.people.rename(user.personId, dto.fullName);
    return { user: { ...user, fullName } };
  }

  @Post('password')
  @HttpCode(200)
  async changePassword(
    @CurrentUser() user: UserDto,
    @Req() request: Request,
    @Body() dto: ChangePasswordDto,
  ): Promise<SessionDto> {
    const token = readSessionToken(request);
    await this.auth.changePassword(user.personId, token, dto);
    return { user };
  }
}
