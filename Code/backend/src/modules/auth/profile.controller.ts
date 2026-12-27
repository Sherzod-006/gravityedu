import { Body, Controller, Patch, UseGuards } from '@nestjs/common';
import { PeopleService } from '../people/people.service.js';
import { ProfileDto, type SessionDto, type UserDto } from './auth.dto.js';
import { CurrentUser, SessionGuard } from './session.guard.js';

/** Kirgan shaxs faqat o‘z profilini o‘zgartiradi: kimligi sessiyadan olinadi. */
@Controller('me')
@UseGuards(SessionGuard)
export class ProfileController {
  constructor(private readonly people: PeopleService) {}

  @Patch()
  async update(
    @CurrentUser() user: UserDto,
    @Body() dto: ProfileDto,
  ): Promise<SessionDto> {
    const { fullName } = await this.people.rename(user.personId, dto.fullName);
    return { user: { ...user, fullName } };
  }
}
