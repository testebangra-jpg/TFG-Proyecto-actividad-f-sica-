import { useMemo, useState } from 'react';
import { FamilyLinkForm } from '@/components/report/family-link-form/family-link-form';
import { GroupSelect } from '@/components/report/group-select/group-select';
import { StudentReportView } from '@/components/report/student-report-view/student-report-view';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import { Card } from '@/components/ui/card/card';
import { QueryState } from '@/components/ui/query-state/query-state';
import { SelectField } from '@/components/ui/select-field/select-field';
import { Toolbar } from '@/components/ui/toolbar/toolbar';
import { PROFILES } from '@/constants/profiles';
import { useAuth } from '@/hooks/use-auth';
import { useFamilyStudents } from '@/hooks/use-family';
import { useGroupSelection } from '@/hooks/use-group-selection';
import { useStudentReport, useStudentReportPdf, useStudents } from '@/hooks/use-students';
import { fullName } from '@/utils/format';

export default function ReportPage() {
  const { user } = useAuth();
  const isFamily = user.perfil === PROFILES.FAMILY;
  const { groupsQuery, groups, idGr, setIdGr } = useGroupSelection(!isFamily);
  const studentsQuery = useStudents(isFamily ? '' : idGr);
  const familyQuery = useFamilyStudents(isFamily);
  const listQuery = isFamily ? familyQuery : studentsQuery;

  const options = useMemo(() => {
    const rows = listQuery.data ?? [];
    return (isFamily ? rows : rows.filter((student) => !student.baja)).map((student) => ({
      idI: String(student.idI),
      nombre: isFamily ? student.nombre : fullName(student),
    }));
  }, [listQuery.data, isFamily]);

  const [chosenStudent, setChosenStudent] = useState('');
  const idI = options.some((o) => o.idI === chosenStudent) ? chosenStudent : (options[0]?.idI ?? '');
  const [chosenDate, setChosenDate] = useState({ idI: '', value: '' });
  const fecha = chosenDate.idI === idI ? chosenDate.value : '';

  const report = useStudentReport(idI, fecha);
  const pdf = useStudentReportPdf();
  const dates = report.data?.fechas ?? [];

  return (
    <>
      <Card title={isFamily ? 'Mi informe' : 'Informe individual'}>
        <QueryState query={groupsQuery}>
          <QueryState query={listQuery}>
            <Toolbar>
              {!isFamily && <GroupSelect groups={groups} value={idGr} onChange={setIdGr} />}
              <SelectField label="Escolar" value={idI} onChange={(event) => setChosenStudent(event.target.value)}>
                {options.map((option) => (
                  <option key={option.idI} value={option.idI}>
                    {option.nombre}
                  </option>
                ))}
              </SelectField>
              {dates.length > 0 && (
                <SelectField
                  label="Fecha de medición"
                  value={fecha || report.data.fecha || ''}
                  onChange={(event) => setChosenDate({ idI, value: event.target.value })}
                >
                  {dates.map((date) => (
                    <option key={date} value={date}>
                      {date}
                    </option>
                  ))}
                </SelectField>
              )}
              {report.data && (
                <Button onClick={() => pdf.mutate({ idI, fecha })} disabled={pdf.isPending}>
                  Descargar PDF
                </Button>
              )}
            </Toolbar>
          </QueryState>
        </QueryState>
        {isFamily && <FamilyLinkForm />}
        {pdf.isError && <Alert variant="error">{pdf.error.message}</Alert>}
        {isFamily && !listQuery.isLoading && options.length === 0 && (
          <p>Aún no tienes ningún escolar vinculado. Pide el código a su centro.</p>
        )}
      </Card>
      <QueryState query={report}>{report.data && <StudentReportView report={report.data} />}</QueryState>
    </>
  );
}
