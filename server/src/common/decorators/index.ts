import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';

import { Profile } from '@/constants/profiles';
import { AuthenticatedRequest, RequestContext } from '../request-context';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

/** La ruta no exige sesión. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Único punto donde se declara el RBAC de cada endpoint. */
export const Roles = (...profiles: Profile[]) => SetMetadata(ROLES_KEY, profiles);

/** Inyecta el contexto de la petición (usuario + IP) para servicios y auditoría. */
export const Ctx = createParamDecorator((_data: unknown, context: ExecutionContext): RequestContext => {
  const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
  return { user: req.user, ip: req.ip };
});
