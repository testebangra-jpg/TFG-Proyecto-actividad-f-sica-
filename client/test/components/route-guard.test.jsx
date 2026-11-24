import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RouteGuard } from '@/components/layout/route-guard/route-guard';
import { PROFILES } from '@/constants/profiles';
import { ROUTES } from '@/constants/routes';
import { AuthContext } from '@/contexts/auth-context';

function renderAt(path, perfil) {
  return render(
    <AuthContext.Provider value={{ user: { perfil } }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={ROUTES.CAPTURE} element={<RouteGuard path={ROUTES.CAPTURE}>Pantalla de captura</RouteGuard>} />
          <Route path={ROUTES.REPORT} element={<p>Pantalla de informes</p>} />
          <Route path={ROUTES.EXPORT} element={<p>Pantalla de exportación</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('RouteGuard', () => {
  it('muestra la pantalla si el perfil tiene acceso', () => {
    renderAt(ROUTES.CAPTURE, PROFILES.TEACHER);
    expect(screen.getByText('Pantalla de captura')).toBeInTheDocument();
  });

  it('redirige al inicio del perfil si no lo tiene', () => {
    renderAt(ROUTES.CAPTURE, PROFILES.RESEARCH);
    expect(screen.queryByText('Pantalla de captura')).not.toBeInTheDocument();
    expect(screen.getByText('Pantalla de exportación')).toBeInTheDocument();
  });
});
