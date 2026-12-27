import { Module } from '@nestjs/common';
import { PresenceModule } from '../attendance/presence.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import {
  MyChildrenController,
  MyGuardiansController,
  SchoolGuardiansController,
} from './guardians.controller.js';
import { GuardianLinksService } from './guardian-links.service.js';

@Module({
  imports: [AuthModule, PeopleModule, PresenceModule],
  controllers: [
    MyChildrenController,
    MyGuardiansController,
    SchoolGuardiansController,
  ],
  providers: [GuardianLinksService],
})
export class GuardiansModule {}
