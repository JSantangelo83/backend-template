import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppConfigService } from '../shared/config/config.service.js';

const DOCS_VERSION = '1.0';

export function setupSwagger(
  app: INestApplication,
  appConfigService: AppConfigService,
) {
  if (!appConfigService.swagger.enabled) return;

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle(`${appConfigService.app.name} API`)
      .setVersion(DOCS_VERSION)
      .addBearerAuth()
      .addSecurityRequirements('bearer')
      .build(),
  );
  SwaggerModule.setup(
    appConfigService.swagger.path,
    app,
    cleanupOpenApiDoc(document),
  );
}
