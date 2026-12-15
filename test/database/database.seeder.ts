import type { DataSource } from 'typeorm';
import type { SeederDependencies } from '../../src/database/typeorm/seeds/seeder.dependencies.js';
import { seeders } from './typeorm.discovery.js';

export class DatabaseSeeder {
  constructor(private readonly dependencies: SeederDependencies) {}

  async seed(dataSource: DataSource) {
    for (const Seeder of seeders) {
      await new Seeder(this.dependencies).run(dataSource);
    }
  }
}
