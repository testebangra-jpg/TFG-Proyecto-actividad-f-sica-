import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Ctx, Public } from '@/common/decorators';
import { RequestContext } from '@/common/request-context';
import { AuditService } from '../audit/audit.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Sesión')
@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly audit: AuditService,
  ) {}

  @Public()
  @Get('auth/demo-usuarios')
  demoUsers() {
    return this.auth.demoUsers();
  }

  @Public()
  @Post('auth/login')
  @HttpCode(200)
  login(@Body() dto: LoginDto, @Ctx() ctx: RequestContext) {
    const user = this.auth.findActiveByEmail(dto.correo);
    if (!user) throw new UnauthorizedException({ error: 'Usuario desconocido' });
    this.audit.log({ ...ctx, user }, 'login', 'Usuario', user.IdU);
    return { token: this.auth.issueToken(user.IdU), usuario: this.auth.toPublic(user) };
  }

  @ApiBearerAuth()
  @Get('me')
  me(@Ctx() ctx: RequestContext) {
    return this.auth.toPublic(ctx.user);
  }
}
