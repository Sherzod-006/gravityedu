import { Module } from '@nestjs/common';
import { MembershipsService } from './memberships.service.js';
import { PeopleService } from './people.service.js';
import { PhotosService } from './photos.service.js';
import { SchoolRolesService } from './school-roles.service.js';

@Module({
  providers: [
    PeopleService,
    PhotosService,
    MembershipsService,
    SchoolRolesService,
  ],
  exports: [
    PeopleService,
    PhotosService,
    MembershipsService,
    SchoolRolesService,
  ],
})
export class PeopleModule {}
