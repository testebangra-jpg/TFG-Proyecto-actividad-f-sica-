import { Button } from '@/components/ui/button/button';
import { Card } from '@/components/ui/card/card';
import { DataTable } from '@/components/ui/data-table/data-table';
import { HelpText } from '@/components/ui/help-text/help-text';

export function ConflictsTable({ conflicts, onValidate, disabled }) {
  const columns = [
    { key: 'escolar', header: 'Escolar' },
    { key: 'prueba', header: 'Prueba' },
    { key: 'fecha', header: 'Fecha' },
    { key: 'valor', header: 'Valor', render: (c) => `${c.lectura} ${c.unidad}` },
    { key: 'autoria', header: 'Autoría', render: (c) => (c.propio ? 'Tú' : 'Otro docente') },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (c) =>
        c.valida ? (
          <strong>Válido</strong>
        ) : (
          <Button size="sm" disabled={disabled} onClick={() => onValidate(c.idR)}>
            Es el válido
          </Button>
        ),
    },
  ];
  return (
    <Card title="Conflictos de sincronización" level={2}>
      <HelpText>Otra sesión registró la misma prueba para el mismo escolar y fecha. Se conservan ambos valores: elige el válido.</HelpText>
      <DataTable caption="Conflictos de sincronización" columns={columns} rows={conflicts} getRowKey={(c) => c.idR} />
    </Card>
  );
}
