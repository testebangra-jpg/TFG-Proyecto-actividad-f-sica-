import './capture-summary.scss';

export function CaptureSummary({ students, measurements, server, absent }) {
  const isMeasured = (s) => measurements[s.idI] || server[s.idI];
  const measured = students.filter(isMeasured).length;
  const absentCount = students.filter((s) => absent[s.idI] && !isMeasured(s)).length;
  return (
    <p className="capture-summary" role="status">
      <strong>{measured}</strong> medidos · <strong>{students.length - measured - absentCount}</strong> sin medir ·{' '}
      <strong>{absentCount}</strong> ausentes
    </p>
  );
}
