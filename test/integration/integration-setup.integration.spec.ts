import { DataSource } from 'typeorm';
import { inject } from 'vitest';
import { adminCredentials } from '../../src/database/typeorm/seeds/users.seeder.js';
import { UsersRepository } from '../../src/users/users.repository.js';
import { UsersService } from '../../src/users/users.service.js';
import { integrationTestSetup } from './integration.setup.js';

describe('Integration test setup', () => {
  const t = integrationTestSetup();

  const currentDatabase = async () => {
    const [{ current_database }] = await t
      .get(DataSource)
      .query('SELECT current_database()');
    return current_database as string;
  };

  describe('one database per worker', () => {
    it("connects to this worker's own database", async () => {
      const poolId = Number(process.env.VITEST_POOL_ID);
      expect(await currentDatabase()).toBe(
        inject('workerDatabases')[poolId - 1],
      );
    });

    it('has a distinct database for every worker', () => {
      const workerDatabases = inject('workerDatabases');
      expect(new Set(workerDatabases).size).toBe(workerDatabases.length);
    });

    it('uses the schema built by the migrations', async () => {
      const migrations = await t
        .get(DataSource)
        .query('SELECT name FROM migrations');
      expect(migrations.length).toBeGreaterThan(0);
    });
  });

  describe('state between tests', () => {
    const leakyUser = {
      name: 'Leak',
      email: 'leak@example.com',
      password: 'supersecret123',
    };

    it('writes data in one test', async () => {
      await t.get(UsersService).create(leakyUser);
    });

    it('does not see data written by the previous test', async () => {
      expect(
        await t.get(UsersRepository).findByEmail(leakyUser.email),
      ).toBeNull();
    });

    it('has the seed data in every test', async () => {
      expect(
        await t.get(UsersRepository).findByEmail(adminCredentials().email),
      ).not.toBeNull();
    });
  });
});
