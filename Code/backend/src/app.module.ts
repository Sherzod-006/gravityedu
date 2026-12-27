import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ErrorFilter } from './common/errors/error.filter.js';
import { createValidationPipe } from './common/validation/validation.pipe.js';
import { validateEnv } from './config/env.js';
import { HealthController } from './health/health.controller.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { GuardiansModule } from './modules/guardians/guardians.module.js';
import { ReportingModule } from './modules/reporting/reporting.module.js';
import { SchoolsModule } from './modules/schools/schools.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    SchoolsModule,
    ReportingModule,
    GuardiansModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_FILTER, useClass: ErrorFilter },
    { provide: APP_PIPE, useFactory: createValidationPipe },
  ],
})
export class AppModule {}
