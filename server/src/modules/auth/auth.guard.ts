import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { IS_PUBLIC_KEY, ROLES_KEY } from '@/common/decorators';
import { AuthenticatedRequest } from '@/common/request-context';
import { Profile } from '@/constants/profiles';
import { AuthService } from './auth.service';

type Req = AuthenticatedRequest & { headers: { authorization?: string }; query: { token?: string } };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest<Req>();
    // ?token= permite abrir el PDF en una pestaña nueva
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '') || req.query.token;
    req.user = this.auth.authenticate(token);
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Profile[] | undefined>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!roles?.length) return true;
    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!roles.includes(user.Perfil as Profile)) throw new ForbiddenException({ error: 'Perfil sin permiso para esta acción' });
    return true;
  }
}
