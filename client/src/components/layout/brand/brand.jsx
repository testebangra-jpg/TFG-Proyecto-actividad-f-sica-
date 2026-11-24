import './brand.scss';

export function Brand() {
  return (
    <div className="brand">
      <span className="brand__logo" aria-hidden="true">
        A
      </span>
      <span className="brand__name">ARAFIT</span>
      <small className="brand__tag">prototipo · datos sintéticos</small>
    </div>
  );
}
