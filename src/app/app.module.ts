import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { createZodValidationPipe } from 'nestjs-zod';
import { AuthModule } from '../auth/auth.module.js';
import { HealthModule } from '../health/health.module.js';
import { DatabaseModule } from '../integrations/databases/typeorm/typeorm.module.js';
import { AppConfigModule } from '../shared/config/config.module.js';
import { UsersModule } from '../users/users.module.js';
import { TypeormAdaptersModule } from './typeorm-adapters.module.js';
// hygen:imports

const StrictZodValidationPipe = createZodValidationPipe({
  strictSchemaDeclaration: true,
});

@Module({
  imports: [
    AppConfigModule,
    UsersModule,
    DatabaseModule,
    TypeormAdaptersModule,
    AuthModule,
    HealthModule,
    // hygen:modules
  ],
  controllers: [],
  providers: [{ provide: APP_PIPE, useClass: StrictZodValidationPipe }],
})
export class AppModule {}
