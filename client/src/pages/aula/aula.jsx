import { GroupSelect } from '@/components/report/group-select/group-select';
import { GroupTestCard } from '@/components/report/group-test-card/group-test-card';
import { TestGrid } from '@/components/report/test-grid/test-grid';
import { Card } from '@/components/ui/card/card';
import { HelpText } from '@/components/ui/help-text/help-text';
import { QueryState } from '@/components/ui/query-state/query-state';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { useGroupSelection } from '@/hooks/use-group-selection';
import { useGroupReport } from '@/hooks/use-groups';
import { groupLabel } from '@/utils/format';

export default function ClassroomPage() {
  const { groupsQuery, groups, idGr, setIdGr } = useGroupSelection();
  const report = useGroupReport(idGr);
  const group = groups.find((item) => String(item.IdGr) === idGr);

  return (
    <>
      <Card title="Informe de aula">
        <QueryState query={groupsQuery}>
          <Toolbar>
            <GroupSelect groups={groups} value={idGr} onChange={setIdGr} />
          </Toolbar>
        </QueryState>
      </Card>
      <QueryState query={report}>
        {report.data && (
          <Card title={group ? groupLabel(group) : 'Grupo'} level={2}>
            <HelpText>
              Resumen del grupo sin identificar a nadie. Con menos de {report.data.kAnonimato} escolares medidos la prueba se oculta
              (k-anonimato).
            </HelpText>
            <TestGrid>
              {report.data.pruebas.map((test) => (
                <GroupTestCard key={test.clave} test={test} minimum={report.data.kAnonimato} />
              ))}
            </TestGrid>
          </Card>
        )}
      </QueryState>
    </>
  );
}
