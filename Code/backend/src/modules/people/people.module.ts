import { Module } from '@nestjs/common';
import { MembershipsService } from './memberships.service.js';
import { PeopleService } from './people.service.js';
import { PhotosService } from './photos.service.js';

@Module({
  providers: [PeopleService, PhotosService, MembershipsService],
  exports: [PeopleService, PhotosService, MembershipsService],
})
export class PeopleModule {}
