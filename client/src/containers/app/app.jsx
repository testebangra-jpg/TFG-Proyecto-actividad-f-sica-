import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell/app-shell';
import { RouteGuard } from '@/components/layout/route-guard/route-guard';
import { HOME_BY_PROFILE, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';
import AdminPage from '@/pages/admin/admin';
import ClassroomPage from '@/pages/aula/aula';
import CapturePage from '@/pages/captura/captura';
import StudentsPage from '@/pages/escolares/escolares';
import ExportPage from '@/pages/exportar/exportar';
import ReportPage from '@/pages/informe/informe';
import LoginPage from '@/pages/login/login';
import TerritorialPage from '@/pages/territorial/territorial';
import './app.scss';

const PAGES = [
  { path: ROUTES.CAPTURE, element: <CapturePage /> },
  { path: ROUTES.REPORT, element: <ReportPage /> },
  { path: ROUTES.STUDENTS, element: <StudentsPage /> },
  { path: ROUTES.ADMIN, element: <AdminPage /> },
  { path: ROUTES.CLASSROOM, element: <ClassroomPage /> },
  { path: ROUTES.EXPORT, element: <ExportPage /> },
  { path: ROUTES.TERRITORIAL, element: <TerritorialPage /> },
];

export default function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <p role="status" className="app__loading">
        Cargando…
      </p>
    );
  }
  if (!user) return <LoginPage />;

  return (
    <Routes>
      <Route element={<AppShell />}>
        {PAGES.map(({ path, element }) => (
          <Route key={path} path={path} element={<RouteGuard path={path}>{element}</RouteGuard>} />
        ))}
        <Route path="*" element={<Navigate to={HOME_BY_PROFILE[user.perfil]} replace />} />
      </Route>
    </Routes>
  );
}
