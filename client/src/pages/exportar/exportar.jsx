import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { Card } from '@/components/ui/card/card';
import { CheckboxGroup } from '@/components/ui/checkbox-group/checkbox-group';
import { HelpText } from '@/components/ui/help-text/help-text';
import { QueryState } from '@/components/ui/query-state/query-state';
import { SelectField } from '@/components/ui/select-field/select-field';
import { TextField } from '@/components/ui/text-field/text-field';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { useActivities } from '@/hooks/use-activities';
import { useCenters } from '@/hooks/use-centers';
import { useDownloadExport, useExportCount } from '@/hooks/use-export';

export default function ExportPage() {
  const centersQuery = useCenters();
  const activitiesQuery = useActivities();
  const [formato, setFormato] = useState('csv');
  const [curso, setCurso] = useState('2026-2027');
  const [centros, setCentros] = useState([]);
  const [pruebas, setPruebas] = useState([]);

  const filters = useMemo(() => ({ formato, curso, centros, pruebas }), [formato, curso, centros, pruebas]);
  const count = useExportCount(filters);
  const download = useDownloadExport();

  const centerOptions = (centersQuery.data ?? []).map((center) => ({ value: String(center.IdC), label: center.Nombre }));
  const testOptions = (activitiesQuery.data ?? []).filter((a) => !a.Derivada).map((a) => ({ value: a.Clave, label: a.Nombre }));
  const rows = count.data?.filas ?? null;

  return (
    <Card
      title="Exportar datos pseudonimizados"
      description="Incluye IdI, sexo, edad exacta, código de centro, prueba, valor, puntuación Z, percentil y versión de la referencia. Nunca incluye NIF ni nombre."
    >
      <Toolbar>
        <SelectField label="Formato" value={formato} onChange={(event) => setFormato(event.target.value)}>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </SelectField>
        <TextField label="Curso escolar" value={curso} onChange={(event) => setCurso(event.target.value)} />
      </Toolbar>
      <QueryState query={centersQuery}>
        <CheckboxGroup legend="Centros (todos si no marcas ninguno)" options={centerOptions} selected={centros} onChange={setCentros} />
      </QueryState>
      <QueryState query={activitiesQuery}>
        <CheckboxGroup legend="Pruebas (todas si no marcas ninguna)" options={testOptions} selected={pruebas} onChange={setPruebas} />
      </QueryState>
      <p role="status">
        <strong>{rows ?? '—'}</strong> registros se exportarán.
      </p>
      {count.isError && <HelpText>No se ha podido calcular el número de registros: {count.error.message}</HelpText>}
      {download.isError && <Alert variant="error">{download.error.message}</Alert>}
      <div>
        <Button onClick={() => download.mutate(filters)} disabled={!rows || download.isPending}>
          Descargar {formato.toUpperCase()}
        </Button>
      </div>
    </Card>
  );
}
