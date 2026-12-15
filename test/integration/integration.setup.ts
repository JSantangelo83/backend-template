import type { Abstract, DynamicModule, Type } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Test, type TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app/app.module.js';
import { DatabaseCleaner } from '../database/database.cleaner.js';
import { DatabaseSeeder } from '../database/database.seeder.js';
import { PasswordHasherMock } from '../mocks/password-hasher.mock.js';

type Hook = () => void | Promise<void>;

export interface IntegrationTestSetupOptions {
  modules?: (Type<unknown> | DynamicModule)[];
  beforeAll?: Hook;
  beforeEach?: Hook;
  afterEach?: Hook;
  afterAll?: Hook;
}

export function integrationTestSetup(
  options: IntegrationTestSetupOptions = {},
) {
  let module: TestingModule | undefined;

  const getModule = () => {
    if (!module)
      throw new Error('Module not ready: use it inside tests or hooks');
    return module;
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: options.modules ?? [AppModule],
    })
      .overrideProvider(PasswordHasher)
      .useClass(PasswordHasherMock)
      .compile();
    await module.init();

    await options.beforeAll?.();
  });

  beforeEach(async () => {
    const dataSource = getModule().get(DataSource);
    await new DatabaseCleaner().clean(dataSource);
    await new DatabaseSeeder({
      passwordHasher: getModule().get(PasswordHasher),
    }).seed(dataSource);

    await options.beforeEach?.();
  });

  afterEach(async () => {
    await options.afterEach?.();
  });

  afterAll(async () => {
    await options.afterAll?.();
    await module?.close();
  });

  return {
    get: <T>(token: Type<T> | Abstract<T> | string | symbol) =>
      getModule().get<T>(token),
  };
}
