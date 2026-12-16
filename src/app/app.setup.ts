import type { INestApplication } from '@nestjs/common';
import { AppConfigService } from '../shared/config/config.service.js';

export function setupApp(app: INestApplication) {
  const appConfigService = app.get(AppConfigService);
  app.setGlobalPrefix(appConfigService.server.apiPrefix, {
    exclude: ['health'],
  });
}
