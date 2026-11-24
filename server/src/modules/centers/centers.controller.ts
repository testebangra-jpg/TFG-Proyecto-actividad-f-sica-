import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { CentersService } from './centers.service';
import { CreateCenterDto } from './dto';

@ApiTags('Centros')
@ApiBearerAuth()
@Controller('centros')
export class CentersController {
  constructor(private readonly centers: CentersService) {}

  @Get()
  @Roles(PROFILES.ADMIN, PROFILES.RESEARCH, PROFILES.EDUCATION_ADMIN)
  list() {
    return this.centers.list();
  }

  @Post()
  @Roles(PROFILES.ADMIN)
  create(@Ctx() ctx: RequestContext, @Body() dto: CreateCenterDto) {
    return this.centers.create(ctx, dto);
  }

  @Post(':id/baja')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  deactivate(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.centers.deactivate(ctx, id);
  }
}
