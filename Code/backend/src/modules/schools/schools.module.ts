import { Module } from '@nestjs/common';
import { AcademicsModule } from '../academics/academics.module.js';
import { AttendanceModule } from '../attendance/attendance.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { MembersController } from './members.controller.js';
import { SchoolMemberGuard } from './school-member.guard.js';
import { SchoolRolesController } from './school-roles.controller.js';
import { SchoolsController } from './schools.controller.js';

@Module({
  imports: [AuthModule, PeopleModule, AttendanceModule, AcademicsModule],
  controllers: [SchoolsController, MembersController, SchoolRolesController],
  providers: [SchoolMemberGuard],
})
export class SchoolsModule {}
