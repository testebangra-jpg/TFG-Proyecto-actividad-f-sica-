import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckResult, HealthCheckService } from '@nestjs/terminus';

import { Public } from '@/common/decorators';
import { now } from '@/common/utils/dates';
import { DatabaseHealthIndicator } from './database.health';

@ApiTags('Salud')
@Public()
@Controller()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseHealthIndicator,
  ) {}

  /** Comprobación ligera que usa el cliente para saber si hay conexión. */
  @Get('salud')
  ping() {
    return { ok: true, hora: now() };
  }

  @Get('health/liveness')
  @HealthCheck()
  liveness(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }

  @Get('health/readiness')
  @HealthCheck()
  readiness(): Promise<HealthCheckResult> {
    return this.health.check([async () => this.database.check()]);
  }
}
