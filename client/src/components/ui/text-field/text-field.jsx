import { useId } from 'react';
import { errorProps, FormField } from '@/components/ui/form-field/form-field';

export function TextField({ label, error, className, ...inputProps }) {
  const id = useId();
  return (
    <FormField id={id} label={label} error={error} className={className}>
      <input id={id} {...errorProps(id, error)} {...inputProps} />
    </FormField>
  );
}
