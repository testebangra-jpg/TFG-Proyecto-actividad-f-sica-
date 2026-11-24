import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import './duplicate-notice.scss';

export function DuplicateNotice({ duplicate, onResolve }) {
  const { escolar, duplicadoDe } = duplicate;
  return (
    <Alert variant="warning" className="duplicate-notice">
      <p>
        <strong>Posible duplicado:</strong> ya existe {escolar.nombre} {escolar.apellido1} (IdI {duplicadoDe}). ¿Es la misma persona?
      </p>
      <div className="duplicate-notice__actions">
        <Button onClick={() => onResolve('misma')}>Sí, reutilizar</Button>
        <Button variant="secondary" onClick={() => onResolve('otra')}>
          No, es otra persona
        </Button>
      </div>
    </Alert>
  );
}
