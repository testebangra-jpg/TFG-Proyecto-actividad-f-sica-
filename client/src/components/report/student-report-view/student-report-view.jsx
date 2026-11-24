import { TestCard } from '@/components/report/test-card/test-card';
import { TestGrid } from '@/components/report/test-grid/test-grid';
import { Card } from '@/components/ui/card/card';
import { HelpText } from '@/components/ui/help-text/help-text';

export function StudentReportView({ report }) {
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
      {report.referencia && (
        <HelpText>
          Referencia: {report.referencia.nombre} (v{report.referencia.version}). Los resultados se calculan por edad exacta y sexo.
        </HelpText>
      )}
    </Card>
  );
}
