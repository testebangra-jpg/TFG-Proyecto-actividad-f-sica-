import { useState } from 'react';
import { GroupSelect } from '@/components/report/group-select/group-select';
import { StudentForm } from '@/components/school/student-form/student-form';
import { StudentsTable } from '@/components/school/students-table/students-table';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { CheckboxField } from '@/components/ui/checkbox-field/checkbox-field';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/confirm-dialog';
import { QueryState } from '@/components/ui/query-state/query-state';
import { TextField } from '@/components/ui/text-field/text-field';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { useFlashMessage } from '@/hooks/use-flash-message';
import { useGroupSelection } from '@/hooks/use-group-selection';
import { useCreateFamilyCode, useCreateStudent, useDeactivateStudent, useStudents } from '@/hooks/use-students';

const matches = (student, query) =>
  `${student.nombre} ${student.apellido1} ${student.apellido2} ${student.nif ?? ''}`.toLowerCase().includes(query.toLowerCase());

export function StudentsPanel() {
  const { groupsQuery, groups, idGr, setIdGr } = useGroupSelection();
  const studentsQuery = useStudents(idGr);
  const createStudent = useCreateStudent();
  const deactivateStudent = useDeactivateStudent();
  const createFamilyCode = useCreateFamilyCode();
  const { flash, success, error, clear } = useFlashMessage();

  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [duplicate, setDuplicate] = useState(null);
  const [toDeactivate, setToDeactivate] = useState(null);

  const closeForm = () => {
    setFormOpen(false);
    setDuplicate(null);
  };

  const submit = async (values, duplicado) => {
    setFieldErrors({});
    try {
      const result = await createStudent.mutateAsync({
        ...values,
        idGr: Number(values.idGr || idGr),
        nif: values.nif || undefined,
        duplicado,
      });
      closeForm();
      success(
        result.reutilizado
          ? `Se reutiliza el escolar existente (IdI ${result.idI}).`
          : `Escolar dado de alta. Clave sintética (IdI): ${result.idI}`,
      );
    } catch (e) {
      if (e.status === 409 && e.body?.duplicadoDe) setDuplicate(e.body);
      else if (e.body?.errores) setFieldErrors(e.body.errores);
      else error(e);
    }
  };

  const confirmDeactivate = async () => {
    const student = toDeactivate;
    setToDeactivate(null);
    try {
      await deactivateStudent.mutateAsync(student.idI);
    } catch (e) {
      error(e);
    }
  };

  const showFamilyCode = async (student) => {
    try {
      const { codigo } = await createFamilyCode.mutateAsync(student.idI);
      success(`Código de vinculación para la familia: ${codigo} (entrégalo al centro/familia; un solo uso)`);
    } catch (e) {
      error(e);
    }
  };

  const visible = (studentsQuery.data ?? []).filter((s) => (showInactive || !s.baja) && matches(s, search));

  return (
    <>
      <QueryState query={groupsQuery}>
        <Toolbar>
          <GroupSelect groups={groups} value={idGr} onChange={setIdGr} />
          <TextField label="Buscar" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre o NIF" />
          <CheckboxField label="Ver bajas" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
          <Button
            onClick={() => {
              setFormOpen(true);
              setFieldErrors({});
              clear();
            }}
          >
            Alta de escolar
          </Button>
        </Toolbar>
        {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
        {formOpen && (
          <StudentForm
            groups={groups}
            defaultGroup={idGr}
            errors={fieldErrors}
            duplicate={duplicate}
            submitting={createStudent.isPending}
            onSubmit={submit}
            onCancel={closeForm}
          />
        )}
        <QueryState query={studentsQuery}>
          <StudentsTable students={visible} onFamilyCode={showFamilyCode} onDeactivate={setToDeactivate} />
        </QueryState>
      </QueryState>
      {toDeactivate && (
        <ConfirmDialog
          title="Dar de baja"
          message={`¿Dar de baja a ${toDeactivate.nombre} ${toDeactivate.apellido1}?`}
          confirmLabel="Dar de baja"
          onConfirm={confirmDeactivate}
          onCancel={() => setToDeactivate(null)}
        />
      )}
    </>
  );
}
