import { Navigate } from 'react-router-dom';
import { HOME_BY_PROFILE, NAV_BY_PROFILE } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';

// RBAC en cliente: solo se renderiza la ruta si figura en la navegación del perfil (el servidor sigue siendo la autoridad).
export function RouteGuard({ path, children }) {
  const { user } = useAuth();
  const allowed = NAV_BY_PROFILE[user.perfil]?.some((link) => link.to === path);
  return allowed ? children : <Navigate to={HOME_BY_PROFILE[user.perfil]} replace />;
}
