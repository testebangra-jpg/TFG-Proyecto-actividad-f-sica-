import { CheckboxField } from '@/components/ui/checkbox-field/checkbox-field';
import { toggleValue } from '@/utils/format';
import './checkbox-group.scss';

// options: [{ value, label }]; `selected` es la lista de valores marcados.
export function CheckboxGroup({ legend, options, selected, onChange }) {
  return (
    <fieldset className="checkbox-group">
      <legend>{legend}</legend>
      {options.map((option) => (
        <CheckboxField
          key={option.value}
          label={option.label}
          checked={selected.includes(option.value)}
          onChange={() => onChange(toggleValue(selected, option.value))}
        />
      ))}
    </fieldset>
  );
}
