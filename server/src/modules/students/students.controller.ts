import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { ChangeGroupDto, CreateStudentDto, LinkFamilyDto, TransferDto } from './dto';
import { StudentsService } from './students.service';

@ApiTags('Escolares')
@ApiBearerAuth()
@Controller()
export class StudentsController {
  constructor(private readonly students: StudentsService) {}

  @Get('grupos')
  @Roles(PROFILES.PRINCIPAL, PROFILES.TEACHER)
  listGroups(@Ctx() ctx: RequestContext) {
    return this.students.listGroups(ctx);
  }

  @Get('escolares')
  @Roles(PROFILES.PRINCIPAL, PROFILES.TEACHER)
  list(@Ctx() ctx: RequestContext, @Query('grupo') grupo?: string) {
    return this.students.list(ctx, grupo ? Number(grupo) : undefined);
  }

  @Post('escolares')
  @Roles(PROFILES.PRINCIPAL)
  create(@Ctx() ctx: RequestContext, @Body() dto: CreateStudentDto, @Res({ passthrough: true }) res: Response) {
    const { status, body } = this.students.create(ctx, dto);
    res.status(status);
    return body;
  }

  @Post('escolares/:id/baja')
  @HttpCode(200)
  @Roles(PROFILES.PRINCIPAL)
  deactivate(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.students.deactivate(ctx, id);
  }

  @Post('escolares/:id/cambiar-grupo')
  @HttpCode(200)
  @Roles(PROFILES.PRINCIPAL)
  changeGroup(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: ChangeGroupDto) {
    return this.students.changeGroup(ctx, id, dto);
  }

  @Post('escolares/:id/transferir')
  @HttpCode(200)
  @Roles(PROFILES.PRINCIPAL, PROFILES.EDUCATION_ADMIN)
  transfer(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number, @Body() dto: TransferDto) {
    return this.students.transfer(ctx, id, dto);
  }

  @Get('escolares/:id/historial')
  @Roles(PROFILES.PRINCIPAL, PROFILES.TEACHER)
  enrollmentHistory(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.students.enrollmentHistory(ctx, id);
  }

  @Post('escolares/:id/codigo-familia')
  @Roles(PROFILES.PRINCIPAL)
  createFamilyCode(@Ctx() ctx: RequestContext, @Param('id', ParseIntPipe) id: number) {
    return this.students.createFamilyCode(ctx, id);
  }

  @Post('familia/vincular')
  @HttpCode(200)
  @Roles(PROFILES.FAMILY)
  linkFamily(@Ctx() ctx: RequestContext, @Body() dto: LinkFamilyDto) {
    return this.students.linkFamily(ctx, dto.codigo);
  }

  @Get('familia/escolares')
  @Roles(PROFILES.FAMILY)
  familyStudents(@Ctx() ctx: RequestContext) {
    return this.students.familyStudents(ctx);
  }
}
