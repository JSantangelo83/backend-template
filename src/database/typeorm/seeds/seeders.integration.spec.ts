import { PasswordHasher } from '@nestjs/authentication';
import { DataSource } from 'typeorm';
import { seeders } from '../../../../test/database/typeorm.discovery.js';
import { integrationTestSetup } from '../../../../test/integration/integration.setup.js';
import type { SeederDependencies } from './seeder.dependencies.js';

const rowCounts = async (dataSource: DataSource) => {
  const counts: Record<string, number> = {};
  for (const { name, target } of dataSource.entityMetadatas) {
    counts[name] = await dataSource.getRepository(target).count();
  }
  return counts;
};

describe('Seeders (integration)', () => {
  const t = integrationTestSetup();

  const dependencies = (): SeederDependencies => ({
    passwordHasher: t.get(PasswordHasher),
  });

  describe.each(seeders.map((Seeder) => [Seeder.name, Seeder] as const))(
    '%s',
    (_name, Seeder) => {
      it('Seeders are idempotent', async () => {
        const dataSource = t.get(DataSource);
        const seeder = new Seeder(dependencies());

        // The test setup has already seeded once; run it a second time.
        const before = await rowCounts(dataSource);
        await seeder.run(dataSource);

        expect(await rowCounts(dataSource)).toEqual(before);
      });
    },
  );
});
