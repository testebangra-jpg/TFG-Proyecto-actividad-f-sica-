import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { ActivitiesService } from './activities.service';
import { CreateActivityDto, UpdateActivityDto } from './dto';

@ApiTags('Catálogo de pruebas')
@ApiBearerAuth()
@Controller('actividades')
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @Get()
  list() {
    return this.activities.list();
  }

  @Post()
  @Roles(PROFILES.ADMIN)
  create(@Ctx() ctx: RequestContext, @Body() dto: CreateActivityDto) {
    return this.activities.create(ctx, dto);
  }

  @Put(':id')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  update(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateActivityDto) {
    return this.activities.update(ctx, id, dto);
  }
}
