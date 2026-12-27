import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PeopleModule } from '../people/people.module.js';
import { StatisticsController } from './statistics.controller.js';
import { StatisticsService } from './statistics.service.js';

@Module({
  imports: [AuthModule, PeopleModule],
  controllers: [StatisticsController],
  providers: [StatisticsService],
})
export class ReportingModule {}
