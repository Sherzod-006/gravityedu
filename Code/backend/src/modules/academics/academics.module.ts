import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { AcademicYearsService } from './academic-years.service.js';
import { ClassGroupsController } from './class-groups.controller.js';
import { ClassGroupsService } from './class-groups.service.js';
import { EnrollmentsService } from './enrollments.service.js';

@Module({
  imports: [AuthModule, PeopleModule],
  controllers: [ClassGroupsController],
  providers: [AcademicYearsService, ClassGroupsService, EnrollmentsService],
  exports: [EnrollmentsService],
})
export class AcademicsModule {}
