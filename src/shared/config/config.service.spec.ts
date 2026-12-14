// src/shared/config/config.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { AppConfigModule } from './config.module.js';
import { AppConfigService } from './config.service.js';

const readEnvFile = (path: string) => parseEnv(readFileSync(path, 'utf8'));

describe('AppConfigService', () => {
  let config: AppConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppConfigModule],
    }).compile();

    config = module.get(AppConfigService);
  });

  it('runs with NODE_ENV=test', () => {
    expect(process.env.NODE_ENV).toBe('test');
  });

  it('uses the DB_NAME from .env.test', () => {
    const testEnv = readEnvFile('.env.test');

    expect(testEnv.DB_NAME).toBeDefined();
    expect(config.db.name).toBe(testEnv.DB_NAME);
  });

  it('uses a different DB than development', () => {
    const testEnv = readEnvFile('.env.test');
    const devEnv = readEnvFile('.env');

    expect(testEnv.DB_NAME).not.toBe(devEnv.DB_NAME);
    expect(config.db.name).not.toBe(devEnv.DB_NAME);
  });
});
