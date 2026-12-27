import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { PeopleService } from '../people/people.service.js';
import { PhotosService } from '../people/photos.service.js';
import { AuthService } from './auth.service.js';
import { readSessionToken } from './session-cookie.js';
import {
  ChangeEmailDto,
  ChangePasswordDto,
  DetailsDto,
  type DeviceSessionDto,
  PhotoDto,
  ProfileDto,
  type SessionDto,
  type UserDto,
} from './auth.dto.js';
import { CurrentUser, SessionGuard } from './session.guard.js';

interface SessionListDto {
  items: DeviceSessionDto[];
  nextCursor: null;
}

/** Kirgan shaxs faqat o‘z profilini o‘zgartiradi: kimligi sessiyadan olinadi. */
@Controller('me')
@UseGuards(SessionGuard)
export class ProfileController {
  constructor(
    private readonly people: PeopleService,
    private readonly photos: PhotosService,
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

  @Put('details')
  async saveDetails(
    @CurrentUser() user: UserDto,
    @Body() { birthDate, phone, region, district, address }: DetailsDto,
  ): Promise<SessionDto> {
    const details = { birthDate, phone, region, district, address };
    await this.people.updateDetails(user.personId, details);
    return { user: { ...user, ...details } };
  }

  @Put('photo')
  async savePhoto(
    @CurrentUser() user: UserDto,
    @Body() dto: PhotoDto,
  ): Promise<SessionDto> {
    const photoUrl = await this.photos.save(user.personId, dto.photo);
    return { user: { ...user, photoUrl } };
  }

  @Delete('photo')
  async removePhoto(@CurrentUser() user: UserDto): Promise<SessionDto> {
    await this.photos.remove(user.personId);
    return { user: { ...user, photoUrl: null } };
  }

  /** Umumiy qurilmada keshdan ochilmasin: har safar sessiya tekshiriladi (ETag, 304). */
  @Get('photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  async photo(
    @CurrentUser() user: UserDto,
    @Res() response: Response,
  ): Promise<void> {
    response.type('image/jpeg').send(await this.photos.read(user.personId));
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

  @Post('email')
  @HttpCode(200)
  async changeEmail(
    @CurrentUser() user: UserDto,
    @Body() dto: ChangeEmailDto,
  ): Promise<SessionDto> {
    return { user: await this.auth.changeEmail(user.personId, dto) };
  }

  @Get('sessions')
  @Header('Cache-Control', 'no-store')
  sessions(
    @CurrentUser() user: UserDto,
    @Req() request: Request,
  ): Promise<SessionListDto> {
    return this.listSessions(user, request);
  }

  /** Joriysidan boshqa hamma sessiyani yopadi. */
  @Delete('sessions')
  async closeOthers(
    @CurrentUser() user: UserDto,
    @Req() request: Request,
  ): Promise<SessionListDto> {
    await this.auth.closeSessions(user.personId, readSessionToken(request));
    return this.listSessions(user, request);
  }

  /** Takror so‘rov ham, begona `id` ham hech narsani o‘zgartirmaydi. */
  @Delete('sessions/:id')
  async closeOne(
    @CurrentUser() user: UserDto,
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SessionListDto> {
    await this.auth.closeSessions(user.personId, readSessionToken(request), id);
    return this.listSessions(user, request);
  }

  private async listSessions(
    user: UserDto,
    request: Request,
  ): Promise<SessionListDto> {
    const token = readSessionToken(request);
    return {
      items: await this.auth.listSessions(user.personId, token),
      nextCursor: null,
    };
  }
}
