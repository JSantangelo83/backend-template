import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { DatabaseModule } from '../integrations/databases/typeorm/typeorm.module.js';
import { AppConfigModule } from '../shared/config/config.module.js';
import { UsersModule } from '../users/users.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeormAdaptersModule } from './typeorm-adapters.module.js';

import { createZodValidationPipe } from 'nestjs-zod';

const StrictZodValidationPipe = createZodValidationPipe({
  strictSchemaDeclaration: true,
});

@Module({
  imports: [
    AppConfigModule,
    UsersModule,
    DatabaseModule,
    TypeormAdaptersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: StrictZodValidationPipe },
  ],
})
export class AppModule {}
