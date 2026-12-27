import { Module } from '@nestjs/common';
import { PresenceModule } from '../attendance/presence.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { ChildrenService } from './children.service.js';
import {
  ChildController,
  MyChildrenController,
  MyGuardiansController,
  SchoolGuardiansController,
} from './guardians.controller.js';
import { GuardianLinksService } from './guardian-links.service.js';

@Module({
  imports: [AuthModule, PeopleModule, PresenceModule],
  controllers: [
    MyChildrenController,
    ChildController,
    MyGuardiansController,
    SchoolGuardiansController,
  ],
  providers: [GuardianLinksService, ChildrenService],
})
export class GuardiansModule {}
