import { useState } from 'react';
import { GroupSelect } from '@/components/report/group-select/group-select';
import { DuplicateNotice } from '@/components/school/duplicate-notice/duplicate-notice';
import { Button } from '@/components/ui/button/button';
import { SelectField } from '@/components/ui/select-field/select-field';
import { TextField } from '@/components/ui/text-field/text-field';
import { EMPTY_STUDENT } from '@/constants/forms';
import '@/components/ui/entity-form/entity-form.scss';

// errors: mapa campo -> mensaje de validación del servidor; duplicate: respuesta 409 con el posible duplicado.
export function StudentForm({ groups, defaultGroup, errors, duplicate, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY_STUDENT, idGr: defaultGroup });
  const bind = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  return (
    <form
      className="entity-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(values);
      }}
    >
      <h2>Alta de escolar</h2>
      {duplicate && <DuplicateNotice duplicate={duplicate} onResolve={(choice) => onSubmit(values, choice)} />}
      <div className="entity-form__grid">
        <TextField label="NIF (opcional)" {...bind('nif')} />
        <TextField label="Nombre" {...bind('nombre')} />
        <TextField label="Primer apellido" {...bind('apellido1')} />
        <TextField label="Segundo apellido" {...bind('apellido2')} />
        <TextField label="Fecha de nacimiento" type="date" {...bind('fechaNac')} />
        <SelectField label="Género" {...bind('sexo')}>
          <option value="F">Femenino</option>
          <option value="M">Masculino</option>
        </SelectField>
        <GroupSelect groups={groups} value={values.idGr} onChange={(idGr) => setValues({ ...values, idGr })} />
      </div>
      <div className="entity-form__actions">
        <Button type="submit" disabled={submitting}>
          Guardar
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
