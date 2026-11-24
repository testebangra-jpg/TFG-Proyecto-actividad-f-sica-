import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Roles } from '@/common/decorators';
import { PROFILES } from '@/constants/profiles';
import { AuditService } from './audit.service';

@ApiTags('Auditoría')
@ApiBearerAuth()
@Controller('auditoria')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @Roles(PROFILES.ADMIN)
  list(@Query('limite') limite?: string) {
    return this.audit.list(Number(limite));
  }
}
