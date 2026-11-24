import { useId } from 'react';
import { errorProps, FormField } from '@/components/ui/form-field/form-field';

export function SelectField({ label, error, className, children, ...selectProps }) {
  const id = useId();
  return (
    <FormField id={id} label={label} error={error} className={className}>
      <select id={id} {...errorProps(id, error)} {...selectProps}>
        {children}
      </select>
    </FormField>
  );
}
