import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app/app.module.js';
import { AppConfigService } from './shared/config/config.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(AppConfigService);

  app.setGlobalPrefix(configService.server.apiPrefix, { exclude: ['health'] });
  setupSwagger(app, configService);

  await app.listen(configService.server.port);
}

const DOCS_TITLE = 'Backend Challenge API Docs';
const DOCS_VERSION = '1.0';

function setupSwagger(app: INestApplication, configService: AppConfigService) {
  if (!configService.swagger.enabled) return;

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder().setTitle(DOCS_TITLE).setVersion(DOCS_VERSION).build(),
  );
  SwaggerModule.setup(
    configService.swagger.path,
    app,
    cleanupOpenApiDoc(document),
  );
}

await bootstrap();
