import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { DataTable } from '@/components/ui/data-table/data-table';
import { HelpText } from '@/components/ui/help-text/help-text';
import { QueryState } from '@/components/ui/query-state/query-state';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { useActivateReference, useReferences } from '@/hooks/use-references';

export function ReferencesTab() {
  const referencesQuery = useReferences();
  const activate = useActivateReference();
  const { flash, success, error } = useFlashMessage();

  const handleActivate = (idRef) =>
    activate.mutate(idRef, {
      onSuccess: (result) =>
        success(`Referencia activada. ${result.recalculados} resultados recalculados; los datos medidos no se han modificado.`),
      onError: error,
    });

  const columns = [
    { key: 'Nombre', header: 'Nombre' },
    { key: 'Version', header: 'Versión' },
    { key: 'Fuente', header: 'Fuente' },
    { key: 'Filas', header: 'Filas' },
    { key: 'estado', header: 'Estado', render: (r) => (r.Activa ? <strong>Activa</strong> : 'Inactiva') },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (r) =>
        !r.Activa && (
          <Button size="sm" disabled={activate.isPending} onClick={() => handleActivate(r.IdRef)}>
            Activar
          </Button>
        ),
    },
  ];

  return (
    <>
      <HelpText>
        Cada informe guarda la versión de referencia usada, de modo que se puede reproducir. Cargar una nueva versión no modifica los datos
        medidos.
      </HelpText>
      {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
      <QueryState query={referencesQuery}>
        <DataTable caption="Tablas de referencia" columns={columns} rows={referencesQuery.data ?? []} getRowKey={(r) => r.IdRef} />
      </QueryState>
    </>
  );
}
