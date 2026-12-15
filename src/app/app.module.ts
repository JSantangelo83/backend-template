import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { DatabaseModule } from '../integrations/databases/typeorm/typeorm.module.js';
import { AppConfigModule } from '../shared/config/config.module.js';
import { UsersModule } from '../users/users.module.js';
import { TypeormAdaptersModule } from './typeorm-adapters.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { createZodValidationPipe } from 'nestjs-zod';
import { HealthModule } from '../health/health.module.js';
import { AppConfigService } from '../shared/config/config.service.js';

const StrictZodValidationPipe = createZodValidationPipe({
  strictSchemaDeclaration: true,
});

@Module({
  imports: [
    AppConfigModule,
    UsersModule,
    DatabaseModule,
    TypeormAdaptersModule,
    AuthenticationModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (appConfigService: AppConfigService) => ({
        accessToken: {
          key: appConfigService.auth.jwtSecret,
          issuer: 'backend-challenge-api',
          audience: 'backend-challenge-api',
          ttl: '15m',
        },
        refreshToken: { ttl: '30d', absoluteTtl: '90d' },
      }),
    }),
    HealthModule,
  ],
  controllers: [],
  providers: [{ provide: APP_PIPE, useClass: StrictZodValidationPipe }],
})
export class AppModule {}
