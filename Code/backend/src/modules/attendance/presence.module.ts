import { Module } from '@nestjs/common';
import { PeopleModule } from '../people/people.module.js';
import { PresenceService } from './presence.service.js';

/** Endpointlardan alohida: kirish moduli ham holatni o‘qiydi, aylanma bog‘liqlik chiqmaydi. */
@Module({
  imports: [PeopleModule],
  providers: [PresenceService],
  exports: [PresenceService],
})
export class PresenceModule {}
