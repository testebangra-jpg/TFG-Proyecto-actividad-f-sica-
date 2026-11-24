import { GroupSelect } from '@/components/report/group-select/group-select';
import { SelectField } from '@/components/ui/select-field/select-field';
import { TextField } from '@/components/ui/text-field/text-field';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { todayIso } from '@/utils/format';

export function CaptureFilters({ groups, activities, idGr, idA, date, onGroupChange, onActivityChange, onDateChange }) {
  const basico = activities.filter((a) => a.Nivel !== 'avanzado');
  const avanzado = activities.filter((a) => a.Nivel === 'avanzado');

  return (
    <Toolbar>
      <GroupSelect groups={groups} value={idGr} onChange={onGroupChange} />
      <TextField
        label="Fecha de la sesión"
        type="date"
        value={date}
        max={todayIso()}
        onChange={(event) => onDateChange(event.target.value)}
      />
      <SelectField label="Prueba" value={idA} onChange={(event) => onActivityChange(event.target.value)}>
        <optgroup label="Básicas">
          {basico.map((activity) => (
            <option key={activity.IdA} value={activity.IdA}>
              {activity.Nombre} ({activity.Unidad})
            </option>
          ))}
        </optgroup>
        {avanzado.length > 0 && (
          <optgroup label="Avanzadas">
            {avanzado.map((activity) => (
              <option key={activity.IdA} value={activity.IdA}>
                {activity.Nombre} ({activity.Unidad})
              </option>
            ))}
          </optgroup>
        )}
      </SelectField>
    </Toolbar>
  );
}
