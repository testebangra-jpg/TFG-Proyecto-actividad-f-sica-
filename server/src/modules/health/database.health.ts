import { Injectable } from '@nestjs/common';
import { HealthIndicatorResult } from '@nestjs/terminus';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class DatabaseHealthIndicator {
  constructor(private readonly db: DatabaseService) {}

  check(key = 'database'): HealthIndicatorResult {
    try {
      this.db.datos.prepare('SELECT 1').get();
      this.db.identidad.prepare('SELECT 1').get();
      return { [key]: { status: 'up' } };
    } catch (error) {
      return { [key]: { status: 'down', message: error instanceof Error ? error.message : 'error' } };
    }
  }
}
