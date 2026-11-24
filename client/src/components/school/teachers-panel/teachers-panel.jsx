import { useState } from 'react';
import { TeachersTable } from '@/components/school/teachers-table/teachers-table';
import { TransferNotice } from '@/components/school/transfer-notice/transfer-notice';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { EntityForm } from '@/components/ui/entity-form/entity-form';
import { QueryState } from '@/components/ui/query-state/query-state';
import { TEACHER_FIELDS } from '@/constants/forms';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { useCreateTeacher, useDeactivateTeacher, useTeachers } from '@/hooks/use-teachers';

export function TeachersPanel() {
  const teachersQuery = useTeachers();
  const createTeacher = useCreateTeacher();
  const deactivateTeacher = useDeactivateTeacher();
  const { flash, success, error } = useFlashMessage();
  const [formOpen, setFormOpen] = useState(false);
  const [transfer, setTransfer] = useState(null);

  const teachers = teachersQuery.data ?? [];

  const create = async (values) => {
    try {
      await createTeacher.mutateAsync(values);
      setFormOpen(false);
      success('Docente dado de alta.');
    } catch (e) {
      error(e);
    }
  };

  const deactivate = async (idPA, traspasarA) => {
    try {
      const result = await deactivateTeacher.mutateAsync({ idPA, traspasarA });
      setTransfer(null);
      success(`Baja registrada${result.traspasados ? ` · ${result.traspasados} registros traspasados` : ''}.`);
    } catch (e) {
      if (e.status === 409) setTransfer({ idPA, records: e.body.registros });
      error(e);
    }
  };

  return (
    <>
      <div>
        <Button onClick={() => setFormOpen(true)}>Alta de docente</Button>
      </div>
      {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
      {formOpen && (
        <EntityForm fields={TEACHER_FIELDS} submitting={createTeacher.isPending} onSubmit={create} onCancel={() => setFormOpen(false)} />
      )}
      <QueryState query={teachersQuery}>
        <TeachersTable teachers={teachers} onDeactivate={(teacher) => deactivate(teacher.IdPA)} />
      </QueryState>
      {transfer && (
        <TransferNotice
          records={transfer.records}
          candidates={teachers.filter((t) => !t.FechaBaja && t.IdPA !== transfer.idPA)}
          onTransfer={(target) => deactivate(transfer.idPA, target)}
          onCancel={() => setTransfer(null)}
        />
      )}
    </>
  );
}
