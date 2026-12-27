import { Module } from '@nestjs/common';
import { MembershipsService } from './memberships.service.js';
import { PeopleService } from './people.service.js';

@Module({
  providers: [PeopleService, MembershipsService],
  exports: [PeopleService, MembershipsService],
})
export class PeopleModule {}
