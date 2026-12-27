import { Module } from '@nestjs/common';
import { AttendanceModule } from '../attendance/attendance.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { MembersController } from './members.controller.js';
import { SchoolMemberGuard } from './school-member.guard.js';
import { SchoolsController } from './schools.controller.js';

@Module({
  imports: [AuthModule, PeopleModule, AttendanceModule],
  controllers: [SchoolsController, MembersController],
  providers: [SchoolMemberGuard],
})
export class SchoolsModule {}
