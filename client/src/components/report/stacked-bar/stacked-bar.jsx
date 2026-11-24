import './stacked-bar.scss';

export function StackedBar({ bands }) {
  return (
    <div>
      <div className="stacked-bar" role="img" aria-label={`Franjas: baja ${bands.baja}, central ${bands.central}, alta ${bands.alta}`}>
        <span className="stacked-bar__segment stacked-bar__segment--low" style={{ flex: bands.baja }} />
        <span className="stacked-bar__segment stacked-bar__segment--mid" style={{ flex: bands.central }} />
        <span className="stacked-bar__segment stacked-bar__segment--high" style={{ flex: bands.alta }} />
      </div>
      <p className="stacked-bar__legend">
        <span>Baja {bands.baja}</span>
        <span>Central {bands.central}</span>
        <span>Alta {bands.alta}</span>
      </p>
    </div>
  );
}
