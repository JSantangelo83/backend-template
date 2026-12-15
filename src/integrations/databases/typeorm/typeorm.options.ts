import type { DataSourceOptions } from 'typeorm';
import type { AppConfig } from '../../../shared/config/configuration.js';

export function typeormOptions(db: AppConfig['db']): DataSourceOptions {
  return {
    type: 'postgres',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: db.name,
    synchronize: false,
  };
}
