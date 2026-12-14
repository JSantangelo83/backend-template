import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { DatabaseModule } from '../integrations/databases/typeorm/typeorm.module.js';
import { AppConfigModule } from '../shared/config/config.module.js';
import { UsersModule } from '../users/users.module.js';
import { TypeormAdaptersModule } from './typeorm-adapters.module.js';

import { createZodValidationPipe } from 'nestjs-zod';
import { HealthModule } from '../health/health.module.js';

const StrictZodValidationPipe = createZodValidationPipe({
  strictSchemaDeclaration: true,
});

@Module({
  imports: [
    AppConfigModule,
    UsersModule,
    DatabaseModule,
    TypeormAdaptersModule,
    HealthModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_PIPE, useClass: StrictZodValidationPipe },
  ],
})
export class AppModule { }
