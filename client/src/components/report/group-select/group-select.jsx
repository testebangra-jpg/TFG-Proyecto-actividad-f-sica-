import { SelectField } from '@/components/ui/select-field/select-field';
import { groupLabel } from '@/utils/format';

export function GroupSelect({ groups, value, onChange, label = 'Grupo' }) {
  return (
    <SelectField label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {groups.map((group) => (
        <option key={group.IdGr} value={group.IdGr}>
          {groupLabel(group)}
        </option>
      ))}
    </SelectField>
  );
}
