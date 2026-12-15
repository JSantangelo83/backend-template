import { DataSource } from 'typeorm';
import { typeormOptions } from '../../src/integrations/databases/typeorm/typeorm.options.js';
import type { AppConfig } from '../../src/shared/config/configuration.js';
import type { DatabaseSeeder } from './database.seeder.js';
import { entities, migrations } from './typeorm.discovery.js';

type DbConfig = AppConfig['db'];

export class DatabaseProvisioner {
  readonly template: string;
  readonly workers: string[];

  constructor(
    private readonly db: DbConfig,
    workerCount: number,
  ) {
    this.template = `${db.name}_template`;
    this.workers = Array.from(
      { length: workerCount },
      (_, i) => `${db.name}_${i + 1}`,
    );
  }

  async dropAll() {
    const names = [...this.workers, this.template];
    await this.runOnServer(
      names.map((name) => `DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
    );
  }

  async createTemplate(databaseSeeder: DatabaseSeeder) {
    await this.runOnServer([`CREATE DATABASE "${this.template}"`]);

    const dataSource = new DataSource({
      ...typeormOptions({ ...this.db, name: this.template }),
      entities,
      migrations,
    });
    await dataSource.initialize();
    try {
      await dataSource.runMigrations();
      await databaseSeeder.seed(dataSource);
    } finally {
      await dataSource.destroy();
    }
  }

  async cloneTemplateForWorkers() {
    await this.runOnServer(
      this.workers.map(
        (name) => `CREATE DATABASE "${name}" TEMPLATE "${this.template}"`,
      ),
    );
  }

  private async runOnServer(statements: string[]) {
    const server = new DataSource(
      typeormOptions({ ...this.db, name: 'postgres' }),
    );
    await server.initialize();
    try {
      for (const statement of statements) await server.query(statement);
    } finally {
      await server.destroy();
    }
  }
}
