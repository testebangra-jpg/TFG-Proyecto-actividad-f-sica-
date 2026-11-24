import './card.scss';
import { cx } from '@/utils/class-names';

// `title` pinta el encabezado de la pantalla (h1) o de una sección (h2) según `level`.
export function Card({ title, level = 1, description, className, children, ...props }) {
  const Heading = `h${level}`;
  return (
    <section className={cx('card', className)} {...props}>
      {title && <Heading className="card__title">{title}</Heading>}
      {description && <p className="card__description">{description}</p>}
      {children}
    </section>
  );
}
