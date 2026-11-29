import { TestCard } from '@/components/report/test-card/test-card';
import { TestGrid } from '@/components/report/test-grid/test-grid';
import { Card } from '@/components/ui/card/card';
import { DataTable } from '@/components/ui/data-table/data-table';
import { HelpText } from '@/components/ui/help-text/help-text';

const HISTORY_COLUMNS = [
  { key: 'cursoEscolar', header: 'Curso escolar' },
  { key: 'grupo', header: 'Grupo' },
  { key: 'centro', header: 'Centro' },
  { key: 'estado', header: 'Estado', render: (h) => (h.fechaBaja ? `Hasta ${h.fechaBaja}` : 'Actual') },
];

export function StudentReportView({ report }) {
  const historial = report.historialAcademico ?? [];
  return (
    <Card title={report.escolar} level={2} aria-live="polite">
      <HelpText>
        {report.grupo} · {report.centro}
        {report.fecha ? ` · medición del ${report.fecha}` : ''}
      </HelpText>
      {report.pruebas.length === 0 && <p>Aún no hay mediciones para este escolar.</p>}
      <TestGrid>
        {report.pruebas.map((test) => (
          <TestCard key={test.clave} test={test} />
        ))}
      </TestGrid>
      {historial.length > 1 && (
        <details style={{ marginTop: 'var(--space-4)' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Historial académico ({historial.length} matrículas)</summary>
          <DataTable
            caption="Historial académico"
            columns={HISTORY_COLUMNS}
            rows={historial}
            getRowKey={(_, i) => i}
            isRowMuted={(h) => !!h.fechaBaja}
          />
        </details>
      )}
      {report.referencia && (
        <HelpText>
          Referencia: {report.referencia.nombre} (v{report.referencia.version}). Los resultados se calculan por edad exacta y sexo.
        </HelpText>
      )}
    </Card>
  );
}
