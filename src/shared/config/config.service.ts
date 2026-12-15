import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from './configuration.js';

@Injectable()
export class AppConfigService {
  constructor(private config: ConfigService<AppConfig, true>) {}

  get app() {
    return this.config.getOrThrow('app', { infer: true });
  }
  get server() {
    return this.config.getOrThrow('server', { infer: true });
  }
  get db() {
    return this.config.getOrThrow('db', { infer: true });
  }
  get swagger() {
    return this.config.getOrThrow('swagger', { infer: true });
  }
  get auth() {
    return this.config.getOrThrow('auth', { infer: true });
  }
}
