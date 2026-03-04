import { formatTemp } from '../../utils/formatters';

export default function HourlyChart({ hourlyData }) {
  if (!hourlyData || hourlyData.length === 0) return null;

  const data = hourlyData.slice(0, 24);
  const temps = data.map(h => h.temp);
  const minTemp = Math.min(...temps) - 2;
  const maxTemp = Math.max(...temps) + 2;

  const W = 800;
  const H = 130;
  const PAD = { top: 24, bottom: 32, left: 10, right: 10 };

  const xStep = (W - PAD.left - PAD.right) / (data.length - 1);
  const yScale = (temp) =>
    PAD.top + (H - PAD.top - PAD.bottom) * (1 - (temp - minTemp) / (maxTemp - minTemp));

  const points = data.map((h, i) => ({
    x: PAD.left + i * xStep,
    y: yScale(h.temp),
    ...h,
  }));

  const pathD = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const cpx = (prev.x + pt.x) / 2;
    return `${acc} C ${cpx} ${prev.y}, ${cpx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${H - PAD.bottom} L ${points[0].x} ${H - PAD.bottom} Z`;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 480, height: 'auto' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {[0.25, 0.5, 0.75].map((r, i) => (
          <line key={i}
            x1={PAD.left} x2={W - PAD.right}
            y1={PAD.top + (H - PAD.top - PAD.bottom) * r}
            y2={PAD.top + (H - PAD.top - PAD.bottom) * r}
            stroke="rgba(255,255,255,0.07)" strokeWidth="1" strokeDasharray="4 4"
          />
        ))}

        <path d={areaD} fill="url(#areaGrad)" />
        <path d={pathD} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" filter="url(#glow)" />

        {points.filter((_, i) => i % 3 === 0).map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="4" fill="white" opacity="0.9" />
            <text x={pt.x} y={pt.y - 10} textAnchor="middle"
              fill="white" fontSize="11" fontWeight="700"
              fontFamily="monospace" opacity="0.9">
              {formatTemp(pt.temp)}
            </text>
            <text x={pt.x} y={H - 8} textAnchor="middle"
              fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="sans-serif">
              {pt.hour}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}