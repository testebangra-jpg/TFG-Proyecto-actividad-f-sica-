import { useState } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { DataTable } from '@/components/ui/data-table/data-table';
import { EntityForm } from '@/components/ui/entity-form/entity-form';
import { QueryState } from '@/components/ui/query-state/query-state';
import { ACTIVITY_EDIT_FIELDS, ACTIVITY_FIELDS } from '@/constants/forms';
import { useActivities, useCreateActivity, useUpdateActivity } from '@/hooks/use-activities';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { nullIfEmpty } from '@/utils/format';

const NIVEL_LABELS = { basico: 'Básico', avanzado: 'Avanzado' };

export function ActivitiesTab() {
  const activitiesQuery = useActivities();
  const createActivity = useCreateActivity();
  const updateActivityMut = useUpdateActivity();
  const { flash, success, error } = useFlashMessage();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const COLUMNS = [
    { key: 'Nombre', header: 'Prueba' },
    { key: 'Unidad', header: 'Unidad' },
    { key: 'rango', header: 'Rango válido', render: (a) => `${a.ValorMin ?? '–'} – ${a.ValorMax ?? '–'}` },
    { key: 'alerta', header: 'Límites de alerta', render: (a) => `${a.AlertaMin ?? '–'} – ${a.AlertaMax ?? '–'}` },
    { key: 'tipo', header: 'Tipo', render: (a) => (a.Derivada ? 'Derivada' : 'Medida') },
    { key: 'nivel', header: 'Nivel', render: (a) => NIVEL_LABELS[a.Nivel] || a.Nivel },
    {
      key: 'acciones',
      header: '',
      render: (a) => (
        <Button variant="secondary" onClick={() => startEdit(a)}>
          Editar
        </Button>
      ),
    },
  ];

  const startEdit = (activity) => {
    setEditing(activity);
    setFormOpen(false);
  };

  const toPayload = (values) => ({
    ...values,
    valorMin: nullIfEmpty(values.valorMin),
    valorMax: nullIfEmpty(values.valorMax),
    alertaMin: nullIfEmpty(values.alertaMin),
    alertaMax: nullIfEmpty(values.alertaMax),
  });

  const create = async (values) => {
    try {
      await createActivity.mutateAsync(toPayload(values));
      setFormOpen(false);
      success('Prueba añadida al catálogo.');
    } catch (e) {
      error(e);
    }
  };

  const update = async (values) => {
    try {
      await updateActivityMut.mutateAsync({ id: editing.IdA, ...toPayload(values) });
      setEditing(null);
      success('Prueba actualizada.');
    } catch (e) {
      error(e);
    }
  };

  return (
    <>
      <div>
        <Button
          onClick={() => {
            setFormOpen(true);
            setEditing(null);
          }}
        >
          Nueva prueba
        </Button>
      </div>
      {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
      {formOpen && !editing && (
        <EntityForm fields={ACTIVITY_FIELDS} submitting={createActivity.isPending} onSubmit={create} onCancel={() => setFormOpen(false)} />
      )}
      {editing && (
        <EntityForm
          title={`Editar: ${editing.Nombre}`}
          fields={ACTIVITY_EDIT_FIELDS}
          initialValues={{
            nombre: editing.Nombre,
            unidad: editing.Unidad ?? '',
            valorMin: editing.ValorMin ?? '',
            valorMax: editing.ValorMax ?? '',
            alertaMin: editing.AlertaMin ?? '',
            alertaMax: editing.AlertaMax ?? '',
            nivel: editing.Nivel ?? 'basico',
          }}
          submitting={updateActivityMut.isPending}
          onSubmit={update}
          onCancel={() => setEditing(null)}
        />
      )}
      <QueryState query={activitiesQuery}>
        <DataTable caption="Catálogo de pruebas" columns={COLUMNS} rows={activitiesQuery.data ?? []} getRowKey={(a) => a.IdA} />
      </QueryState>
    </>
  );
}
