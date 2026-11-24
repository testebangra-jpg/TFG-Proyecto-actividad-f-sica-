import { DataTable } from '@/components/ui/data-table/data-table';
import { HelpText } from '@/components/ui/help-text/help-text';
import { QueryState } from '@/components/ui/query-state/query-state';
import { useAuditLog } from '@/hooks/use-references';
import './audit-tab.scss';

const COLUMNS = [
  { key: 'fecha', header: 'Fecha', render: (e) => new Date(e.FechaHora).toLocaleString() },
  { key: 'usuario', header: 'Usuario', render: (e) => e.Correo ?? '—' },
  { key: 'Accion', header: 'Acción' },
  { key: 'entidad', header: 'Entidad', render: (e) => `${e.Entidad} ${e.IdEntidad}` },
  { key: 'Detalle', header: 'Detalle', className: 'audit-tab__detail' },
];

export function AuditTab() {
  const auditQuery = useAuditLog();
  return (
    <>
      <HelpText>Registro de solo inserción: no se puede modificar ni borrar.</HelpText>
      <QueryState query={auditQuery}>
        <DataTable caption="Auditoría" columns={COLUMNS} rows={auditQuery.data ?? []} getRowKey={(e) => e.IdE} />
      </QueryState>
    </>
  );
}
