import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { AssignCentersDto, AssignResearchersDto, CreateProjectDto, UpdateProjectDto } from './dto';
import { ProjectsService } from './projects.service';

@ApiTags('Proyectos')
@ApiBearerAuth()
@Controller('proyectos')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @Roles(PROFILES.ADMIN, PROFILES.RESEARCH)
  list() {
    return this.projects.list();
  }

  @Get(':id')
  @Roles(PROFILES.ADMIN, PROFILES.RESEARCH)
  get(@Param('id', ParseIntPipe) id: number) {
    return this.projects.get(id);
  }

  @Post()
  @Roles(PROFILES.ADMIN)
  create(@Ctx() ctx: RequestContext, @Body() dto: CreateProjectDto) {
    return this.projects.create(ctx, dto);
  }

  @Put(':id')
  @Roles(PROFILES.ADMIN)
  update(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto) {
    return this.projects.update(ctx, id, dto);
  }

  @Post(':id/baja')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  deactivate(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.projects.deactivate(ctx, id);
  }

  @Post(':id/centros')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  assignCenters(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: AssignCentersDto) {
    return this.projects.assignCenters(ctx, id, dto);
  }

  @Post(':id/investigadores')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  assignResearchers(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: AssignResearchersDto) {
    return this.projects.assignResearchers(ctx, id, dto);
  }
}
