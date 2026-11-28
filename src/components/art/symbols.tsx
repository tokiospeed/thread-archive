import { createRng } from '../../lib/random';
import { spiralPath } from '../../lib/geometry';

/**
 * A vocabulary of tiny organic geometric marks. Each grid cell receives a
 * unique combination of gesture, scale and angle.
 */

export function buildSymbol(seed: number) {
  const rng = createRng(seed);
  const type = rng.int(0, 9);
  const scale = rng.range(0.78, 1.16);
  const rotation = rng.range(-16, 16);
  const accent = rng.chance(0.18);
  const color = accent ? 'var(--terracotta)' : 'var(--charcoal)';

  switch (type) {
    case 0: {
      // two connected circles
      const r = rng.range(4.6, 6.6);
      const dx = rng.range(5, 9);
      return {
        color,
        elements: (
          <g>
            <circle cx={24 - dx * 0.5} cy={24 - 2} r={r} />
            <circle cx={24 + dx * 0.5} cy={24 + 2} r={r * rng.range(0.7, 1)} />
            <path d={`M ${24 - dx * 0.5 + r * 0.7} ${24 - 1.4} L ${24 + dx * 0.5 - r * 0.7} ${24 + 1.4}`} />
          </g>
        ),
      };
    }
    case 1: {
      // intersecting arcs
      const r = rng.range(7, 10);
      const gap = rng.range(1.5, 2.6);
      return {
        color,
        elements: (
          <g>
            <path d={`M ${24 - r} ${24 - gap} A ${r} ${r} 0 1 0 ${24 - r} ${24 + gap}`} />
            <path d={`M ${24 + r} ${24 - gap} A ${r} ${r} 0 1 1 ${24 + r} ${24 + gap}`} />
          </g>
        ),
      };
    }
    case 2: {
      // three point radial mark
      const r = rng.range(8, 12);
      const offset = rng.range(0, Math.PI);
      return {
        color,
        elements: (
          <g>
            {[0, 1, 2].map((i) => {
              const a = offset + (i / 3) * Math.PI * 2;
              return (
                <g key={i}>
                  <path
                    d={`M ${24 + Math.cos(a) * 2} ${24 + Math.sin(a) * 2} L ${24 + Math.cos(a) * r} ${24 + Math.sin(a) * r}`}
                  />
                  <circle cx={24 + Math.cos(a) * r} cy={24 + Math.sin(a) * r} r={0.9} fill={color} stroke="none" />
                </g>
              );
            })}
          </g>
        ),
      };
    }
    case 3: {
      // incomplete ring
      const r = rng.range(7, 11);
      const start = rng.range(0, Math.PI * 2);
      const sweep = rng.range(3.4, 5.2);
      const end = start + sweep;
      return {
        color,
        elements: (
          <g>
            <path
              d={`M ${24 + Math.cos(start) * r} ${24 + Math.sin(start) * r} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${
                24 + Math.cos(end) * r
              } ${24 + Math.sin(end) * r}`}
            />
            <circle cx={24 + Math.cos(end) * r} cy={24 + Math.sin(end) * r} r={0.8} fill={color} stroke="none" />
          </g>
        ),
      };
    }
    case 4: {
      // abstract plant
      const h = rng.range(10, 15);
      const lean = rng.range(-4, 4);
      return {
        color,
        elements: (
          <g>
            <path d={`M 24 34 C ${24 + lean * 0.4} ${34 - h * 0.5} ${24 + lean} ${34 - h * 0.8} ${24 + lean} ${34 - h}`} />
            <path d={`M ${24 + lean * 0.6} ${34 - h * 0.55} q -6 -2 -6 -7 q 6 0 6 7`} />
            <path d={`M ${24 + lean * 0.8} ${34 - h * 0.8} q 6 -1 7 -6 q -6 -1 -7 6`} />
          </g>
        ),
      };
    }
    case 5: {
      // mirrored curves
      const w = rng.range(5, 9);
      const h = rng.range(5, 10);
      return {
        color,
        elements: (
          <g>
            <path d={`M 24 ${24 - h} C ${24 - w} ${24 - h * 0.4} ${24 - w} ${24 + h * 0.4} 24 ${24 + h}`} />
            <path d={`M 24 ${24 - h} C ${24 + w} ${24 - h * 0.4} ${24 + w} ${24 + h * 0.4} 24 ${24 + h}`} />
          </g>
        ),
      };
    }
    case 6: {
      // cross ticks
      const r = rng.range(6, 10);
      const o = rng.range(3, 6);
      return {
        color,
        elements: (
          <g>
            <path d={`M ${24 - r} 24 L ${24 + r} 24`} />
            <path d={`M 24 ${24 - r} L 24 ${24 + r}`} />
            <path d={`M ${24 - o} ${24 - o} l ${o * 0.7} ${o * 0.7}`} opacity={0.6} />
            <path d={`M ${24 + o} ${24 - o} l ${-o * 0.7} ${o * 0.7}`} opacity={0.6} />
          </g>
        ),
      };
    }
    case 7: {
      // nested arcs
      const r = rng.range(6, 10);
      const gap = rng.range(4, 7);
      return {
        color,
        elements: (
          <g>
            <path d={`M ${24 - r} ${24 + gap} A ${r} ${r} 0 0 1 ${24 + r} ${24 + gap}`} />
            <path d={`M ${24 - r * 0.6} ${24 + gap * 0.7} A ${r * 0.6} ${r * 0.6} 0 0 1 ${24 + r * 0.6} ${24 + gap * 0.7}`} opacity={0.65} />
          </g>
        ),
      };
    }
    case 8: {
      // tiny spiral
      const r = rng.range(7, 10);
      return {
        color,
        elements: (
          <g>
            <path d={spiralPath(24, 24, r, rng.range(1.6, 2.6), seed, 0.08)} />
          </g>
        ),
      };
    }
    default: {
      // orbit with a satellite
      const rx = rng.range(7, 11);
      const ry = rx * rng.range(0.45, 0.8);
      return {
        color,
        elements: (
          <g>
            <ellipse cx="24" cy="24" rx={rx} ry={ry} transform={`rotate(${rng.range(-30, 30)} 24 24)`} />
            <circle cx={24 + rx} cy="24" r={1.1} fill={color} stroke="none" />
          </g>
        ),
      };
    }
  }
}
