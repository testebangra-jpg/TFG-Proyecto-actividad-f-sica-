import { Button } from '@/components/ui/button/button';
import { DataTable } from '@/components/ui/data-table/data-table';
import './students-table.scss';

export function StudentsTable({ students, onFamilyCode, onDeactivate }) {
  const columns = [
    { key: 'idI', header: 'IdI' },
    { key: 'nombre', header: 'Nombre', render: (s) => `${s.nombre} ${s.apellido1} ${s.apellido2}` },
    { key: 'nif', header: 'NIF', render: (s) => s.nif ?? '—' },
    { key: 'fechaNac', header: 'Nacimiento' },
    { key: 'genero', header: 'Género' },
    { key: 'estado', header: 'Estado', render: (s) => (s.baja ? 'Baja' : 'Alta') },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (s) =>
        !s.baja && (
          <div className="students-table__actions">
            <Button size="sm" variant="secondary" onClick={() => onFamilyCode(s)}>
              Código familia
            </Button>
            <Button size="sm" variant="danger" onClick={() => onDeactivate(s)}>
              Baja
            </Button>
          </div>
        ),
    },
  ];
  return (
    <DataTable
      caption="Escolares del grupo"
      columns={columns}
      rows={students}
      getRowKey={(s) => s.idI}
      isRowMuted={(s) => s.baja}
      emptyMessage="No hay escolares que coincidan."
    />
  );
}
