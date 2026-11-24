import { Outlet } from 'react-router-dom';
import { AppHeader } from '@/components/layout/app-header/app-header';
import { SkipLink } from '@/components/layout/skip-link/skip-link';
import { PROFILES } from '@/constants/profiles';
import { useAuth } from '@/hooks/use-auth';
import { useAutoSync } from '@/hooks/use-sync-queue';
import './app-shell.scss';

const MAIN_ID = 'contenido';

export function AppShell() {
  const { user, logout } = useAuth();
  useAutoSync(user.perfil === PROFILES.TEACHER);

  return (
    <>
      <SkipLink targetId={MAIN_ID} />
      <AppHeader user={user} onLogout={logout} />
      <main id={MAIN_ID} tabIndex={-1} className="app-shell__main">
        <Outlet />
      </main>
    </>
  );
}
