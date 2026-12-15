import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource, DataSourceOptions } from 'typeorm';
import { typeormOptions } from '../../integrations/databases/typeorm/typeorm.options.js';
import { configuration } from '../../shared/config/configuration.js';
import type { SeederOptions } from 'typeorm-extension';

if (existsSync('.env')) process.loadEnvFile('.env');

const { db } = configuration();

export default new DataSource({
  ...typeormOptions(db),
  entities: [join(import.meta.dirname, '../../**/*.typeorm.entity.js')],
  migrations: [
    join(import.meta.dirname, '../../database/typeorm/migrations/*.js'),
  ],
  seeds: [join(import.meta.dirname, '../../database/typeorm/seeds/*.js')],
} as DataSourceOptions & SeederOptions);
