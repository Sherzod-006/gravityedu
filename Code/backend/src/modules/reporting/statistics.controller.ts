import { Controller, Get, Header, Param, UseGuards } from '@nestjs/common';
import { SessionGuard } from '../auth/session.guard.js';
import { Allow, SchoolMemberGuard } from '../schools/school-member.guard.js';
import {
  type SchoolStatistics,
  StatisticsService,
} from './statistics.service.js';

@Controller('schools/:schoolId/statistics')
@UseGuards(SessionGuard, SchoolMemberGuard)
@Allow('STATISTICS_VIEW')
export class StatisticsController {
  constructor(private readonly statistics: StatisticsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  read(@Param('schoolId') schoolId: string): Promise<SchoolStatistics> {
    return this.statistics.forSchool(schoolId);
  }
}
