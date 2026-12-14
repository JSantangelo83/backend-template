import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigService } from '../../../shared/config/config.service.js';
import { typeormOptions } from './typeorm.options.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        ...typeormOptions(config.db),
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class DatabaseModule { }
