import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module.js';
import { setupApp } from './app/app.setup.js';
import { AppConfigService } from './shared/config/config.service.js';
import { setupSwagger } from './app/swagger.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(AppConfigService);

  setupApp(app);
  setupSwagger(app, configService);

  await app.listen(configService.server.port);
}

await bootstrap();
