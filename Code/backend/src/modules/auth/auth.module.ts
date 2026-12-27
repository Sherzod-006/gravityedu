import { Module } from '@nestjs/common';
import { PeopleModule } from '../people/people.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [PeopleModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
