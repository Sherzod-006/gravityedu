import { Module } from '@nestjs/common';
import { PresenceModule } from '../attendance/presence.module.js';
import { ActivityService } from './activity.service.js';

@Module({
  imports: [PresenceModule],
  providers: [ActivityService],
  exports: [ActivityService],
})
export class ActivityModule {}
