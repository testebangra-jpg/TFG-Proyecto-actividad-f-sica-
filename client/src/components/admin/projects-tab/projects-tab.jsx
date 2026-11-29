import { useState } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { DataTable } from '@/components/ui/data-table/data-table';
import { EntityForm } from '@/components/ui/entity-form/entity-form';
import { QueryState } from '@/components/ui/query-state/query-state';
import { PROJECT_FIELDS } from '@/constants/forms';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { useCreateProject, useDeactivateProject, useProjects } from '@/hooks/use-projects';

export function ProjectsTab() {
  const projectsQuery = useProjects();
  const createProject = useCreateProject();
  const deactivateProject = useDeactivateProject();
  const { flash, success, error } = useFlashMessage();
  const [formOpen, setFormOpen] = useState(false);

  const create = async (values) => {
    try {
      await createProject.mutateAsync(values);
      setFormOpen(false);
      success('Proyecto creado.');
    } catch (e) {
      error(e);
    }
  };

  const columns = [
    { key: 'Nombre', header: 'Nombre' },
    { key: 'Descripcion', header: 'Descripción' },
    { key: 'FechaInicio', header: 'Inicio' },
    { key: 'FechaFin', header: 'Fin', render: (p) => p.FechaFin ?? '—' },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (p) =>
        !p.FechaBaja && (
          <Button size="sm" variant="danger" onClick={() => deactivateProject.mutate(p.IdP, { onError: error })}>
            Baja
          </Button>
        ),
    },
  ];

  return (
    <>
      <div>
        <Button onClick={() => setFormOpen(true)}>Nuevo proyecto</Button>
      </div>
      {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
      {formOpen && (
        <EntityForm fields={PROJECT_FIELDS} submitting={createProject.isPending} onSubmit={create} onCancel={() => setFormOpen(false)} />
      )}
      <QueryState query={projectsQuery}>
        <DataTable
          caption="Proyectos de investigación"
          columns={columns}
          rows={projectsQuery.data ?? []}
          getRowKey={(p) => p.IdP}
          isRowMuted={(p) => !!p.FechaBaja}
        />
      </QueryState>
    </>
  );
}
