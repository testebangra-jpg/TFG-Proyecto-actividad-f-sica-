import { EvolutionLine } from '@/components/report/evolution-line/evolution-line';
import { PercentileMeter } from '@/components/report/percentile-meter/percentile-meter';
import './test-card.scss';

export function TestCard({ test }) {
  return (
    <article className="test-card" data-band={test.franja}>
      <h3 className="test-card__title">
        {test.nombre}
        <span className="test-card__value">
          {test.valor} <small>{test.unidad}</small>
          {test.fueraDeRango && (
            <span className="test-card__alert" title="Valor fuera del rango esperado">
              !
            </span>
          )}
        </span>
      </h3>
      <PercentileMeter percentile={test.percentil} band={test.franja} />
      <p className="test-card__message">{test.mensaje}</p>
      <EvolutionLine history={test.historico} />
    </article>
  );
}
