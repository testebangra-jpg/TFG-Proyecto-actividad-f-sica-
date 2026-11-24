import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brand } from '@/components/layout/brand/brand';
import { Alert } from '@/components/ui/alert/alert';
import { QueryState } from '@/components/ui/query-state/query-state';
import { LOGIN_PROFILE_LABELS } from '@/constants/profiles';
import { HOME_BY_PROFILE } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';
import { useDemoUsers } from '@/hooks/use-demo-users';
import './login.scss';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const demoUsers = useDemoUsers();
  const [error, setError] = useState('');

  const enter = async (correo) => {
    try {
      const user = await login(correo);
      navigate(HOME_BY_PROFILE[user.perfil]);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <main className="login">
      <section className="login__hero">
        <Brand />
        <h1 className="login__title">
          Mide. Compara. <em>Mejora.</em>
        </h1>
        <p className="login__lead">
          Condición física y estado ponderal del alumnado aragonés: capta datos sin conexión, sincroniza y obtén informes con percentiles de
          referencia.
        </p>
      </section>
      <section className="login__panel">
        <h2>Elige un perfil</h2>
        <Alert variant="info">Modo demostración: el acceso real será por OIDC (Keycloak). Todos los datos son sintéticos.</Alert>
        {error && <Alert variant="error">{error}</Alert>}
        <QueryState query={demoUsers}>
          <ul className="login__profiles" aria-label="Perfiles de demostración">
            {demoUsers.data?.map((user) => (
              <li key={user.Correo}>
                <button type="button" className="login__profile" onClick={() => enter(user.Correo)}>
                  <span className="login__avatar" aria-hidden="true">
                    {user.Nombre.charAt(0)}
                  </span>
                  <span className="login__who">
                    <strong>{LOGIN_PROFILE_LABELS[user.Perfil]}</strong>
                    <span>{user.Nombre}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </QueryState>
      </section>
    </main>
  );
}
