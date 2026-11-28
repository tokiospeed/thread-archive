/* Twelve distinct geometric compositions, each drawn from its own geometry.
 * Every one lives in a 100 × 100 coordinate space. */

import { createRng } from '../../lib/random';
import { spiralPath } from '../../lib/geometry';

export type PatternProps = { seed: number };

const ink = 'var(--charcoal)';
const terra = 'var(--terracotta)';
const gold = 'var(--gold)';

/* 01 — concentric semicircular arcs */
export function PatternArcs({ seed }: PatternProps) {
  const rng = createRng(seed);
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: 7 }, (_, i) => {
        const r = 8 + i * 6.2;
        return (
          <path
            key={i}
            data-draw
            d={`M ${8 - r} 50 A ${r} ${r} 0 0 1 ${8 + r} 50`}
            stroke={i % 3 === 2 ? terra : ink}
            strokeWidth={0.55}
            opacity={0.68 - i * 0.03}
          />
        );
      })}
      <path data-draw d="M 8 50 L 8 96" stroke={gold} strokeWidth={0.5} opacity={0.55} />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={`d${i}`} cx={8} cy={50 + (i - 2) * 11} r={rng.range(0.7, 1.5)} fill={gold} opacity={0.5} stroke="none" />
      ))}
    </g>
  );
}

/* 02 — repeating square spirals */
export function PatternSquareSpirals({ seed }: PatternProps) {
  const rng = createRng(seed);
  const spiral = (ox: number, oy: number, size: number, dir: number) => {
    const pts: string[] = [];
    let x = ox;
    let y = oy;
    let len = size;
    let angle = dir;
    for (let i = 0; i < 5; i++) {
      const nx = x + Math.cos(angle) * len;
      const ny = y + Math.sin(angle) * len;
      pts.push(`M ${x.toFixed(1)} ${y.toFixed(1)} L ${nx.toFixed(1)} ${ny.toFixed(1)}`);
      x = nx;
      y = ny;
      angle += Math.PI / 2;
      len *= 0.72;
    }
    return pts.join(' ');
  };
  return (
    <g fill="none" stroke={ink} strokeWidth={0.55} opacity={0.75} strokeLinecap="square">
      <path data-draw d={spiral(10, 12, 26, 0)} />
      <path data-draw d={spiral(62, 12, 26, Math.PI / 2)} stroke={terra} />
      <path data-draw d={spiral(10, 62, 26, -Math.PI / 2)} stroke={gold} />
      <path data-draw d={spiral(62, 62, 26, Math.PI)} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={rng.range(8, 92)} cy={rng.range(8, 92)} r={rng.range(0.5, 1.1)} fill={ink} stroke="none" opacity={0.45} />
      ))}
    </g>
  );
}

/* 03 — dense radial circular lines */
export function PatternRadialLines({ seed }: PatternProps) {
  const rng = createRng(seed);
  const lines = Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2;
    const r1 = 10;
    const r2 = 36 + rng.range(-3, 6);
    return (
      <line
        key={i}
        data-draw
        x1={50 + Math.cos(a) * r1}
        y1={50 + Math.sin(a) * r1}
        x2={50 + Math.cos(a) * r2}
        y2={50 + Math.sin(a) * r2}
        stroke={i % 11 === 0 ? terra : i % 7 === 0 ? gold : ink}
        strokeWidth={0.45}
        opacity={0.6}
      />
    );
  });
  return (
    <g fill="none">
      {lines}
      <circle data-draw cx="50" cy="50" r="10" stroke={ink} strokeWidth={0.5} opacity={0.7} />
      <circle data-draw cx="50" cy="50" r="39" stroke={ink} strokeWidth={0.4} opacity={0.45} strokeDasharray="2 4" />
    </g>
  );
}

/* 04 — interlocking diamond patterns */
export function PatternDiamonds({ seed }: PatternProps) {
  const rng = createRng(seed);
  const diamond = (cx: number, cy: number, r: number) =>
    `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
  return (
    <g fill="none" strokeWidth={0.55}>
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const cx = 18 + col * 32 + (row % 2 ? 16 : 0);
          const cy = 18 + row * 32;
          return (
            <path
              key={`${row}-${col}`}
              data-draw
              d={diamond(cx, cy, 19)}
              stroke={(row + col) % 3 === 0 ? terra : ink}
              opacity={0.62}
            />
          );
        })
      )}
      <path data-draw d={diamond(50, 50, 42)} stroke={gold} opacity={0.4} />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={rng.range(6, 94)} cy={rng.range(6, 94)} r={rng.range(0.6, 1.4)} fill={ink} stroke="none" opacity={0.4} />
      ))}
    </g>
  );
}

/* 05 — alternating curved wave structures */
export function PatternWaves({ seed }: PatternProps) {
  const rng = createRng(seed);
  return (
    <g fill="none" strokeWidth={0.55} strokeLinecap="round">
      {Array.from({ length: 10 }, (_, i) => {
        const y = 12 + i * 8.4;
        const amp = 5 + rng.range(-1.5, 2.6);
        const phase = i % 2 === 0 ? 0 : Math.PI;
        const d = `M -4 ${y.toFixed(1)} C 18 ${(y - amp + phase * 0.01).toFixed(1)} 32 ${(y + amp).toFixed(1)} 50 ${y.toFixed(
          1
        )} C 68 ${(y - amp).toFixed(1)} 82 ${(y + amp).toFixed(1)} 104 ${y.toFixed(1)}`;
        return <path key={i} data-draw d={d} stroke={i % 4 === 2 ? terra : ink} opacity={0.6} />;
      })}
    </g>
  );
}

/* 06 — mathematical grid with irregular intersections */
export function PatternGrid({ seed }: PatternProps) {
  const rng = createRng(seed);
  const cols = 6;
  const rows = 6;
  const jitterX = Array.from({ length: cols + 1 }, (_, i) => (i / cols) * 96 + 2 + rng.range(-2.4, 2.4));
  const jitterY = Array.from({ length: rows + 1 }, (_, i) => (i / rows) * 96 + 2 + rng.range(-2.4, 2.4));
  return (
    <g fill="none" strokeWidth={0.45}>
      {jitterY.map((y, i) => (
        <path
          key={`r${i}`}
          data-draw
          d={`M ${jitterX[0].toFixed(1)} ${y.toFixed(1)} L ${jitterX[jitterX.length - 1].toFixed(1)} ${(y + rng.range(-1.4, 1.4)).toFixed(1)}`}
          stroke={i === 3 ? terra : ink}
          opacity={0.55}
        />
      ))}
      {jitterX.map((x, i) => (
        <path
          key={`c${i}`}
          data-draw
          d={`M ${x.toFixed(1)} ${jitterY[0].toFixed(1)} L ${(x + rng.range(-1.4, 1.4)).toFixed(1)} ${jitterY[jitterY.length - 1].toFixed(1)}`}
          stroke={i === 4 ? gold : ink}
          opacity={0.55}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const c = rng.int(0, cols - 1);
        const r = rng.int(0, rows - 1);
        return (
          <circle
            key={`p${i}`}
            cx={jitterX[c + 1]}
            cy={jitterY[r + 1]}
            r={rng.range(0.7, 1.7)}
            fill="none"
            stroke={terra}
            strokeWidth={0.5}
            opacity={0.6}
          />
        );
      })}
    </g>
  );
}

/* 07 — repeating tiny circles */
export function PatternTinyCircles({ seed }: PatternProps) {
  const rng = createRng(seed);
  const cols = 7;
  const rows = 7;
  return (
    <g fill="none">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const x = 10 + c * 13.3 + (r % 2 ? 6.6 : 0);
          const y = 10 + r * 13.3;
          const rad = rng.range(1.1, 5.2);
          return (
            <circle
              key={`${r}-${c}`}
              data-draw
              cx={x}
              cy={y}
              r={rad}
              stroke={(r + c) % 9 === 0 ? terra : ink}
              strokeWidth={0.45}
              opacity={0.62}
            />
          );
        })
      )}
    </g>
  );
}

/* 08 — radial fan made from thin strokes */
export function PatternFan({ seed }: PatternProps) {
  const rng = createRng(seed);
  const origin = { x: 6, y: 94 };
  const rays = Array.from({ length: 30 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 29) * (Math.PI * 0.94);
    const r = 70 + rng.range(-6, 8);
    return (
      <line
        key={i}
        data-draw
        x1={origin.x}
        y1={origin.y}
        x2={origin.x + Math.cos(a) * r}
        y2={origin.y + Math.sin(a) * r}
        stroke={i % 8 === 0 ? terra : i % 5 === 0 ? gold : ink}
        strokeWidth={0.4}
        opacity={0.55}
      />
    );
  });
  return (
    <g fill="none">
      {rays}
      <path data-draw d="M 6 94 A 34 34 0 0 1 39 65" stroke={ink} strokeWidth={0.6} opacity={0.5} />
    </g>
  );
}

/* 09 — overlapping incomplete circles */
export function PatternIncompleteCircles({ seed }: PatternRNGProps) {
  const rng = createRng(seed);
  const circles = Array.from({ length: 6 }, (_, i) => {
    const cx = rng.range(26, 74);
    const cy = rng.range(26, 74);
    const r = rng.range(13, 25);
    const start = rng.range(0, Math.PI * 2);
    const sweep = rng.range(3.4, 5.4);
    const end = start + sweep;
    return (
      <path
        key={i}
        data-draw
        d={`M ${(cx + Math.cos(start) * r).toFixed(1)} ${(cy + Math.sin(start) * r).toFixed(1)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${(
          cx +
          Math.cos(end) * r
        ).toFixed(1)} ${(cy + Math.sin(end) * r).toFixed(1)}`}
        stroke={i % 3 === 0 ? terra : ink}
        strokeWidth={0.5}
        opacity={0.6}
      />
    );
  });
  return <g fill="none">{circles}</g>;
}
type PatternRNGProps = { seed: number };

/* 10 — sequence of concentric squares */
export function PatternConcentricSquares({ seed }: PatternProps) {
  const rng = createRng(seed);
  const squares = Array.from({ length: 7 }, (_, i) => {
    const s = 16 + i * 10.5;
    const rot = (i * 2.4 + rng.range(-1, 1)) * (Math.PI / 180);
    return (
      <rect
        key={i}
        data-draw
        x={50 - s / 2}
        y={50 - s / 2}
        width={s}
        height={s}
        fill="none"
        stroke={i % 3 === 1 ? terra : i % 3 === 2 ? gold : ink}
        strokeWidth={0.5}
        opacity={0.62}
        transform={`rotate(${rot.toFixed(2)} 50 50)`}
      />
    );
  });
  return <g>{squares}</g>;
}

/* 11 — complex woven-line structure */
export function PatternWoven({ seed }: PatternProps) {
  const rng = createRng(seed);
  const wave = (fixed: number, vertical: boolean, phase: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const coord = 4 + t * 92;
      const off = Math.sin(t * Math.PI * 3 + phase) * 4.4;
      pts.push(`${vertical ? (fixed + off).toFixed(1) : coord.toFixed(1)} ${vertical ? coord.toFixed(1) : (fixed + off).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
  };
  const hLines = Array.from({ length: 8 }, (_, i) => (
    <path key={`h${i}`} data-draw d={wave(14 + i * 10.2, false, i * 0.6)} stroke={ink} strokeWidth={0.45} opacity={0.55} />
  ));
  const vLines = Array.from({ length: 8 }, (_, i) => (
    <path
      key={`v${i}`}
      data-draw
      d={wave(14 + i * 10.2, true, i * 0.9 + Math.PI / 2)}
      stroke={i % 4 === 1 ? terra : i % 4 === 3 ? gold : ink}
      strokeWidth={0.45}
      opacity={0.5}
    />
  ));
  return (
    <g fill="none">
      {hLines}
      {vLines}
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={`d${i}`} cx={rng.range(8, 92)} cy={rng.range(8, 92)} r={rng.range(0.7, 1.3)} fill={terra} stroke="none" opacity={0.5} />
      ))}
    </g>
  );
}

/* 12 — organic spiral of progressively expanding paths */
export function PatternExpandingSpiral({ seed }: PatternProps) {
  return (
    <g fill="none" strokeWidth={0.5}>
      <path data-draw d={spiralPath(50, 50, 46, 3.4, seed, 0.05)} stroke={ink} opacity={0.7} />
      <path data-draw d={spiralPath(50, 50, 33, 2.6, seed + 13, 0.07)} stroke={terra} opacity={0.6} />
      <path data-draw d={spiralPath(50, 50, 20, 1.9, seed + 29, 0.09)} stroke={gold} opacity={0.65} />
      <path data-draw d={spiralPath(50, 50, 9, 1.2, seed + 41, 0.11)} stroke={ink} opacity={0.5} />
    </g>
  );
}

export const PATTERNS = [
  { key: 'arcs', name: 'concentric semicircular arcs', Component: PatternArcs, accent: 'terra' },
  { key: 'spirals', name: 'repeating square spirals', Component: PatternSquareSpirals, accent: 'gold' },
  { key: 'radial', name: 'dense radial circular lines', Component: PatternRadialLines, accent: 'ink' },
  { key: 'diamonds', name: 'interlocking diamond patterns', Component: PatternDiamonds, accent: 'terra' },
  { key: 'waves', name: 'alternating curved wave structures', Component: PatternWaves, accent: 'ink' },
  { key: 'grid', name: 'mathematical grid, irregular intersections', Component: PatternGrid, accent: 'gold' },
  { key: 'dots', name: 'repeating tiny circles', Component: PatternTinyCircles, accent: 'terra' },
  { key: 'fan', name: 'radial fan from thin strokes', Component: PatternFan, accent: 'ink' },
  { key: 'rings', name: 'overlapping incomplete circles', Component: PatternIncompleteCircles, accent: 'gold' },
  { key: 'squares', name: 'sequence of concentric squares', Component: PatternConcentricSquares, accent: 'terra' },
  { key: 'woven', name: 'complex woven-line structure', Component: PatternWoven, accent: 'ink' },
  { key: 'organic', name: 'organic spiral, expanding paths', Component: PatternExpandingSpiral, accent: 'gold' },
] as const;
