import { Body, Controller, Get, HttpCode, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';

import { Ctx, Roles } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { PROFILES } from '@/constants/profiles';
import { ExportQueryDto, ImportDto } from './dto';
import { ExportService } from './export.service';

@ApiTags('Exportación e importación')
@ApiBearerAuth()
@Controller('export')
export class ExportController {
  constructor(private readonly exporter: ExportService) {}

  @Get()
  @Roles(PROFILES.RESEARCH)
  export(@Ctx() ctx: RequestContext, @Query() query: ExportQueryDto, @Res() res: Response) {
    const result = this.exporter.run(ctx, query);
    if ('count' in result) return res.json({ filas: result.count });
    if (result.format === 'json') {
      res.setHeader('Content-Disposition', 'attachment; filename="arafit-export.json"');
      return res.json(result.rows);
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="arafit-export.csv"');
    return res.send(result.csv);
  }

  @Post('import')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  import(@Ctx() ctx: RequestContext, @Body() dto: ImportDto) {
    return this.exporter.import(ctx, dto.registros);
  }

  @Post('import/csv')
  @HttpCode(200)
  @Roles(PROFILES.ADMIN)
  importCsv(@Ctx() ctx: RequestContext, @Body() body: { csv: string }) {
    const rows = this.exporter.parseCsv(body.csv);
    return this.exporter.import(ctx, rows);
  }
}
