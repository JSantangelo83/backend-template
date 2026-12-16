import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import supertest from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app/app.module.js';
import { setupApp } from '../../src/app/app.setup.js';
import { AppConfigService } from '../../src/shared/config/config.service.js';
import { DatabaseCleaner } from '../database/database.cleaner.js';
import { DatabaseSeeder } from '../database/database.seeder.js';
import { PasswordHasherMock } from '../mocks/password-hasher.mock.js';
import type {
  Abstract,
  DynamicModule,
  INestApplication,
  Type,
} from '@nestjs/common';

type Hook = () => void | Promise<void>;

export interface E2eTestSetupOptions {
  modules?: (Type<unknown> | DynamicModule)[];
  beforeAll?: Hook;
  beforeEach?: Hook;
  afterEach?: Hook;
  afterAll?: Hook;
}

export function e2eTestSetup(options: E2eTestSetupOptions = {}) {
  let app: INestApplication | undefined;
  let prefix = '';

  const getApp = () => {
    if (!app) throw new Error('App not ready: use it inside tests or hooks');
    return app;
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: options.modules ?? [AppModule],
    })
      .overrideProvider(PasswordHasher)
      .useClass(PasswordHasherMock)
      .compile();

    app = module.createNestApplication();
    setupApp(app);
    await app.init();
    prefix = `/${app.get(AppConfigService).server.apiPrefix}`;

    await options.beforeAll?.();
  });

  beforeEach(async () => {
    const dataSource = getApp().get(DataSource);
    await new DatabaseCleaner().clean(dataSource);
    await new DatabaseSeeder({
      passwordHasher: getApp().get(PasswordHasher),
    }).seed(dataSource);

    await options.beforeEach?.();
  });

  afterEach(async () => {
    await options.afterEach?.();
  });

  afterAll(async () => {
    await options.afterAll?.();
    await app?.close();
  });

  return {
    get: <T>(token: Type<T> | Abstract<T> | string | symbol) =>
      getApp().get<T>(token),

    request: ({ prefixed = true }: { prefixed?: boolean } = {}) => {
      const server = supertest(getApp().getHttpServer());
      const base = prefixed ? prefix : '';
      return {
        get: (path: string) => server.get(`${base}${path}`),
        post: (path: string) => server.post(`${base}${path}`),
        put: (path: string) => server.put(`${base}${path}`),
        patch: (path: string) => server.patch(`${base}${path}`),
        delete: (path: string) => server.delete(`${base}${path}`),
      };
    },
  };
}
