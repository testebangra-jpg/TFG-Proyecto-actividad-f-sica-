import { StackedBar } from '@/components/report/stacked-bar/stacked-bar';
import { plural } from '@/utils/format';
import '@/components/report/test-card/test-card.scss';
import './group-test-card.scss';

export function GroupTestCard({ test, minimum }) {
  return (
    <article className="test-card">
      <h3 className="test-card__title">
        {test.nombre}
        {!test.oculto && (
          <span className="test-card__value">
            {test.media} <small>{test.unidad}</small>
          </span>
        )}
      </h3>
      {test.oculto ? (
        <p className="group-test-card__hidden">
          Oculto: solo {test.n} {plural(test.n, 'escolar medido', 'escolares medidos')} (mínimo {minimum}).
        </p>
      ) : (
        <>
          <StackedBar bands={test.franjas} />
          <p className="test-card__message">
            Mediana <strong>{test.mediana}</strong> {test.unidad} · {test.n} {plural(test.n, 'escolar medido', 'escolares medidos')}
          </p>
        </>
      )}
    </article>
  );
}
