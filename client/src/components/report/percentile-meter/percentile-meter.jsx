import { BAND_MESSAGES } from '@/constants/measurements';
import './percentile-meter.scss';

export function PercentileMeter({ percentile, band }) {
  if (percentile == null) {
    return <p className="percentile-meter__empty">Sin posición calculable (no hay referencia para esta edad o sexo).</p>;
  }
  const rounded = Math.round(percentile);
  return (
    <div>
      <div className="percentile-meter" role="img" aria-label={`Percentil ${rounded} de 100. ${BAND_MESSAGES[band]}`}>
        <span className="percentile-meter__zone percentile-meter__zone--low" />
        <span className="percentile-meter__zone percentile-meter__zone--mid" />
        <span className="percentile-meter__zone percentile-meter__zone--high" />
        <span className="percentile-meter__marker" style={{ left: `${percentile}%` }} />
      </div>
      <div className="percentile-meter__legend">
        <span>0</span>
        <span>
          Percentil {rounded} · {BAND_MESSAGES[band]}
        </span>
        <span>100</span>
      </div>
    </div>
  );
}
