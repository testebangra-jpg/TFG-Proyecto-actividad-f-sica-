import { Button } from '@/components/ui/button/button';
import { DataTable } from '@/components/ui/data-table/data-table';

export function TeachersTable({ teachers, onDeactivate }) {
  const columns = [
    { key: 'nombre', header: 'Nombre', render: (t) => `${t.Nombre} ${t.Apellido1} ${t.Apellido2}` },
    { key: 'NIF', header: 'NIF' },
    { key: 'estado', header: 'Estado', render: (t) => (t.FechaBaja ? 'Baja' : 'Alta') },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (t) =>
        !t.FechaBaja && (
          <Button size="sm" variant="danger" onClick={() => onDeactivate(t)}>
            Baja
          </Button>
        ),
    },
  ];
  return <DataTable caption="Docentes" columns={columns} rows={teachers} getRowKey={(t) => t.IdPA} isRowMuted={(t) => !!t.FechaBaja} />;
}
