import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { CreateReferenceDto } from './dto';
import { ReferencesService } from './references.service';

@ApiTags('Referencias')
@ApiBearerAuth()
@Controller('referencias')
export class ReferencesController {
  constructor(private readonly references: ReferencesService) {}

  @Get()
  @Roles(PROFILES.ADMIN, PROFILES.RESEARCH)
  list() {
    return this.references.list();
  }

  @Post()
  @Roles(PROFILES.ADMIN)
  create(@Ctx() ctx: RequestContext, @Body() dto: CreateReferenceDto) {
    return this.references.create(ctx, dto);
  }

  @Post(':id/activar')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  activate(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.references.activate(ctx, id);
  }
}
