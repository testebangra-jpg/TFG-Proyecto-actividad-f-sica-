import { Logger as NestLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';

import { AppModule } from './app.module';
import { setupApp } from './app.setup';
import { CORS_ORIGINS, EXEC_ENVIRONMENT, PORT, PROJECT_VERSION } from './constants/env';
import { INTERNAL_ROUTES } from './constants/internal-routes';
import { SeedService } from './modules/seed/seed.service';

export async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  setupApp(app);

  app.enableCors({ origin: CORS_ORIGINS() });
  app.use(helmet());
  app.enableShutdownHooks();

  // Swagger solo fuera de PROD
  if (!EXEC_ENVIRONMENT.PROD) {
    const config = new DocumentBuilder()
      .setTitle('ARAFIT API')
      .setDescription('API de condición física del alumnado aragonés (datos sintéticos de demostración)')
      .setVersion(PROJECT_VERSION)
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    for (const route of INTERNAL_ROUTES) delete document.paths[route];
    SwaggerModule.setup('swagger', app, document);
  }

  const seeded = app.get(SeedService).seedIfEmpty();
  if (seeded) NestLogger.log(`Base de datos vacía: datos sintéticos cargados (${seeded.individuos} escolares)`, 'Bootstrap');

  await app.listen(PORT());
  NestLogger.log(`API ARAFIT en http://localhost:${PORT()}/api`, 'Bootstrap');
}
