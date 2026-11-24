import 'reflect-metadata';
import { config } from 'dotenv';

config();

import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { SeedService } from './modules/seed/seed.service';

// Recarga los datos sintéticos de demostración: `npm run seed`
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  console.log('Datos sintéticos cargados:', app.get(SeedService).run());
  await app.close();
}

main();
