import type { TestProject } from 'vitest/node';
import { configuration } from '../../src/shared/config/configuration.js';
import { DatabaseProvisioner } from '../database/database.provisioner.js';
import { DatabaseSeeder } from '../database/database.seeder.js';
import { PasswordHasherMock } from '../mocks/password-hasher.mock.js';

export default async function setup(project: TestProject) {
  Object.assign(process.env, project.config.env);

  const databaseProvisioner = new DatabaseProvisioner(
    configuration().db,
    project.config.maxWorkers,
  );
  const databaseSeeder = new DatabaseSeeder({
    passwordHasher: new PasswordHasherMock(),
  });

  await databaseProvisioner.dropAll();
  await databaseProvisioner.createTemplate(databaseSeeder);
  await databaseProvisioner.cloneTemplateForWorkers();

  project.provide('workerDatabases', databaseProvisioner.workers);

  return () => databaseProvisioner.dropAll();
}
