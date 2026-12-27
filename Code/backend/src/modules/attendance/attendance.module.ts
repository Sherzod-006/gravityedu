import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import {
  MyPresenceController,
  PresenceController,
} from './presence.controller.js';
import { PresenceModule } from './presence.module.js';

@Module({
  imports: [AuthModule, PeopleModule, PresenceModule],
  controllers: [MyPresenceController, PresenceController],
  exports: [PresenceModule],
})
export class AttendanceModule {}
