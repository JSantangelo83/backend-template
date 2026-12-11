import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppConfigModule } from '../shared/config/config.module.js';
import { ZodValidationPipe } from '../shared/zod/zod-validation.pipe.js';
import { UsersModule } from '../users/users.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from '../integrations/databases/typeorm/typeorm.module.js';
import { TypeormAdaptersModule } from './typeorm-adapters.module.js';

@Module({
  imports: [AppConfigModule, UsersModule, DatabaseModule, TypeormAdaptersModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: ZodValidationPipe }
  ],
})
export class AppModule { }