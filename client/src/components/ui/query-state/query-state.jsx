import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import './query-state.scss';

// Estados de carga y error coherentes para cualquier consulta; si hay datos, pinta `children`.
export function QueryState({ query, loadingLabel = 'Cargando…', children }) {
  if (query.isLoading) {
    return (
      <p role="status" className="query-state__loading">
        {loadingLabel}
      </p>
    );
  }
  if (query.isError) {
    return (
      <Alert variant="error" className="query-state__error">
        <span>{query.error.message}</span>
        <Button size="sm" variant="secondary" onClick={() => query.refetch()}>
          Reintentar
        </Button>
      </Alert>
    );
  }
  return children;
}
