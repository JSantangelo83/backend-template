import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { typeormOptions } from '../../integrations/databases/typeorm/typeorm.options.js';
import { configuration } from '../../shared/config/configuration.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const { db } = configuration();

export default new DataSource({
  ...typeormOptions(db),
  entities: [join(import.meta.dirname, '../../**/*.typeorm.adapter.js')],
  migrations: [join(import.meta.dirname, '../../database/typeorm/migrations/*.js')],
});