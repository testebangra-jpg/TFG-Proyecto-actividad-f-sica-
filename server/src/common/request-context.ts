import { Usuario } from '@/modules/database/types';

// Lo único que los servicios necesitan saber de la petición HTTP.
export interface RequestContext {
  user: Usuario;
  ip?: string;
}

export interface AuthenticatedRequest {
  user: Usuario;
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, unknown>;
}
