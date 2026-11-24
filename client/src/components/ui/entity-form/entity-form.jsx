import { useState } from 'react';
import { Button } from '@/components/ui/button/button';
import { SelectField } from '@/components/ui/select-field/select-field';
import { TextField } from '@/components/ui/text-field/text-field';
import './entity-form.scss';

const initialValuesOf = (fields, initial) =>
  Object.fromEntries(fields.map((f) => [f.name, initial?.[f.name] ?? (f.options ? f.options[0]?.value : '') ?? '']));

export function EntityForm({ title, fields, onSubmit, onCancel, submitting, initialValues }) {
  const [values, setValues] = useState(() => initialValuesOf(fields, initialValues));

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      {title && <h2>{title}</h2>}
      <div className="entity-form__grid">
        {fields.map((field) =>
          field.type === 'select' ? (
            <SelectField
              key={field.name}
              label={field.label}
              required={field.required}
              value={values[field.name]}
              onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
            >
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </SelectField>
          ) : (
            <TextField
              key={field.name}
              label={field.label}
              type={field.type}
              required={field.required}
              value={values[field.name]}
              onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
            />
          ),
        )}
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
