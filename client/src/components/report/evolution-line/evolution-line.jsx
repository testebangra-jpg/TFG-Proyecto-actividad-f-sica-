import './evolution-line.scss';

const W = 240;
const H = 80;
const PAD = { top: 8, right: 8, bottom: 18, left: 28 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;

const BANDS = [
  { y1: 0, y2: 25, cls: 'evolution-chart__band--low' },
  { y1: 25, y2: 75, cls: 'evolution-chart__band--mid' },
  { y1: 75, y2: 100, cls: 'evolution-chart__band--high' },
];

function toX(i, total) {
  return PAD.left + (total > 1 ? (i / (total - 1)) * INNER_W : INNER_W / 2);
}

function toY(percentil) {
  return PAD.top + INNER_H - (percentil / 100) * INNER_H;
}

function EvolutionChart({ points }) {
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i, points.length).toFixed(1)},${toY(p.percentil).toFixed(1)}`).join(' ');

  return (
    <svg className="evolution-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Evolución del percentil">
      {BANDS.map((b) => (
        <rect key={b.cls} className={b.cls} x={PAD.left} y={toY(b.y2)} width={INNER_W} height={((b.y2 - b.y1) / 100) * INNER_H} />
      ))}
      <line className="evolution-chart__ref" x1={PAD.left} x2={PAD.left + INNER_W} y1={toY(50)} y2={toY(50)} />
      <path className="evolution-chart__line" d={pathD} />
      {points.map((p, i) => (
        <g key={p.fecha}>
          <circle className="evolution-chart__dot" cx={toX(i, points.length)} cy={toY(p.percentil)} r="3" />
          <text className="evolution-chart__label-x" x={toX(i, points.length)} y={H - 2} textAnchor="middle">
            {p.fecha.slice(5)}
          </text>
        </g>
      ))}
      {[0, 25, 50, 75, 100].map((v) => (
        <text key={v} className="evolution-chart__label-y" x={PAD.left - 3} y={toY(v) + 3} textAnchor="end">
          {v}
        </text>
      ))}
    </svg>
  );
}

export function EvolutionLine({ history }) {
  const points = history.filter((entry) => entry.percentil != null);
  if (points.length < 2) return null;
  return (
    <div className="evolution-line">
      <EvolutionChart points={points} />
      <p className="evolution-line__text">{points.map((entry) => `${entry.fecha}: P${Math.round(entry.percentil)}`).join(' → ')}</p>
    </div>
  );
}
