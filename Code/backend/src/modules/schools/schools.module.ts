import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { MembersController } from './members.controller.js';
import { SchoolMemberGuard } from './school-member.guard.js';
import { SchoolsController } from './schools.controller.js';

@Module({
  imports: [AuthModule, PeopleModule],
  controllers: [SchoolsController, MembersController],
  providers: [SchoolMemberGuard],
})
export class SchoolsModule {}
