import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module.js';
import { AppConfigService } from './shared/config/config.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(AppConfigService)
  app.listen(configService.server.port)
}

await bootstrap();
