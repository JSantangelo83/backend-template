/// <reference types="vite/client" />
import type { DataSource } from 'typeorm';
import type { SeederDependencies } from '../../src/database/typeorm/seeds/seeder.dependencies.js';

type AnyModule = Record<string, unknown>;

export type SeederClass = new (dependencies: SeederDependencies) => {
  run(dataSource: DataSource): Promise<unknown>;
};

const exportsOf = (modules: Record<string, AnyModule>) =>
  Object.values(modules).flatMap((module) => Object.values(module));

export const entities = exportsOf(
  import.meta.glob<AnyModule>('../../src/**/*.typeorm.entity.ts', {
    eager: true,
  }),
) as Function[];

export const migrations = exportsOf(
  import.meta.glob<AnyModule>('../../src/database/typeorm/migrations/*.ts', {
    eager: true,
  }),
) as Function[];

export const seeders = Object.values(
  import.meta.glob<{ default: SeederClass }>(
    '../../src/database/typeorm/seeds/*.seeder.ts',
    {
      eager: true,
    },
  ),
).map((module) => module.default);
