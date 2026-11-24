import { Button } from '@/components/ui/button/button';
import { useOnline } from '@/hooks/use-online';
import { useSyncQueue } from '@/hooks/use-sync-queue';
import { cx } from '@/utils/class-names';
import { plural } from '@/utils/format';
import './connection-status.scss';

export function ConnectionStatus() {
  const online = useOnline();
  const { pending, sync } = useSyncQueue();
  return (
    <div
      className={cx('connection-status', online ? 'connection-status--online' : 'connection-status--offline')}
      role="status"
      aria-live="polite"
    >
      <span>{online ? 'Con conexión' : 'Sin conexión'}</span>
      <span>
        · {pending} {plural(pending, 'pendiente', 'pendientes')}
      </span>
      {online && pending > 0 && (
        <Button size="sm" onClick={sync}>
          Sincronizar
        </Button>
      )}
    </div>
  );
}
