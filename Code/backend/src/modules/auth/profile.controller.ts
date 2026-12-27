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
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  type ActivityDto,
  ActivityService,
} from '../activity/activity.service.js';
import { ListQueryDto, type Page } from '../../common/pagination/pagination.js';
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
    private readonly activity: ActivityService,
  ) {}

  @Patch()
  async update(
    @CurrentUser() user: UserDto,
    @Body() dto: ProfileDto,
  ): Promise<SessionDto> {
    const { fullName } = await this.people.rename(user.personId, dto.fullName);
    if (fullName !== user.fullName) {
      await this.activity.record(user.personId, 'NAME_CHANGED');
    }
    return { user: { ...user, fullName } };
  }

  @Put('details')
  async saveDetails(
    @CurrentUser() user: UserDto,
    @Body() { birthDate, phone, region, district, address }: DetailsDto,
  ): Promise<SessionDto> {
    const details = { birthDate, phone, region, district, address };
    await this.people.updateDetails(user.personId, details);
    const changed = (Object.keys(details) as (keyof typeof details)[]).filter(
      (field) => details[field] !== user[field],
    );
    if (changed.length > 0) {
      await this.activity.record(user.personId, 'DETAILS_CHANGED', {
        details: changed,
      });
    }
    return { user: { ...user, ...details } };
  }

  @Put('photo')
  async savePhoto(
    @CurrentUser() user: UserDto,
    @Body() dto: PhotoDto,
  ): Promise<SessionDto> {
    const photoUrl = await this.photos.save(user.personId, dto.photo);
    await this.activity.record(user.personId, 'PHOTO_CHANGED');
    return { user: { ...user, photoUrl } };
  }

  @Delete('photo')
  async removePhoto(@CurrentUser() user: UserDto): Promise<SessionDto> {
    await this.photos.remove(user.personId);
    if (user.photoUrl) {
      await this.activity.record(user.personId, 'PHOTO_REMOVED');
    }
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
    await this.activity.record(user.personId, 'PASSWORD_CHANGED');
    return { user };
  }

  @Post('email')
  @HttpCode(200)
  async changeEmail(
    @CurrentUser() user: UserDto,
    @Body() dto: ChangeEmailDto,
  ): Promise<SessionDto> {
    const changed = await this.auth.changeEmail(user.personId, dto);
    if (changed.email !== user.email) {
      await this.activity.record(user.personId, 'EMAIL_CHANGED');
    }
    return { user: changed };
  }

  /** O‘z faoliyati: har kim ko‘radi. */
  @Get('activity')
  @Header('Cache-Control', 'no-store')
  listActivity(
    @CurrentUser() user: UserDto,
    @Query() query: ListQueryDto,
  ): Promise<Page<ActivityDto>> {
    return this.activity.listOwn(user.personId, query);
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
    await this.closeSessions(user, request);
    return this.listSessions(user, request);
  }

  /** Takror so‘rov ham, begona `id` ham hech narsani o‘zgartirmaydi. */
  @Delete('sessions/:id')
  async closeOne(
    @CurrentUser() user: UserDto,
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SessionListDto> {
    await this.closeSessions(user, request, id);
    return this.listSessions(user, request);
  }

  private async closeSessions(
    user: UserDto,
    request: Request,
    id?: string,
  ): Promise<void> {
    const token = readSessionToken(request);
    if (await this.auth.closeSessions(user.personId, token, id)) {
      await this.activity.record(user.personId, 'SESSIONS_CLOSED');
    }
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
