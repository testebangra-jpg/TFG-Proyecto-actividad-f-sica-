import './skip-link.scss';

export function SkipLink({ targetId }) {
  return (
    <a href={`#${targetId}`} className="skip-link">
      Saltar al contenido
    </a>
  );
}
