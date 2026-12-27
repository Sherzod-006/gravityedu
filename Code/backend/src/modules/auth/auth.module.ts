import { Module } from '@nestjs/common';
import { ActivityModule } from '../activity/activity.module.js';
import { PeopleModule } from '../people/people.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { ProfileController } from './profile.controller.js';
import { SessionGuard } from './session.guard.js';

@Module({
  imports: [PeopleModule, ActivityModule],
  controllers: [AuthController, ProfileController],
  providers: [AuthService, SessionGuard],
  exports: [AuthService, SessionGuard, ActivityModule],
})
export class AuthModule {}
