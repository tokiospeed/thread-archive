import { createRng } from '../../lib/random';
import { smoothOpen, type Point } from '../../lib/geometry';

export type TreeStroke = {
  d: string;
  width: number;
  color: string;
  opacity: number;
  kind: 'branch' | 'leaf' | 'flower' | 'dot';
  sway: number;
};

const MAX_DEPTH = 4;

/** How many leaves hang from a branch of a given generation. */
const LEAF_DENSITY: Record<number, [number, number]> = {
  1: [6, 10],
  2: [5, 8],
  3: [4, 7],
  4: [3, 5],
};


/**
 * A botanical specimen drawn by code: one thin irregular stem, recursive
 * branches, fine twigs, leaf clusters and the occasional flower.
 */
export function generateTree(seed: number, height: number, spread = 0.55): TreeStroke[] {
  const rng = createRng(seed);
  const strokes: TreeStroke[] = [];

  const brown = '#8A7862';
  const ink = '#20201D';
  const terra = '#B98275';

  // main stem
  const stemPts: Point[] = [];
  const lean = rng.range(-0.1, 0.1);
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const y = -height * t;
    const x = lean * height * t * t + Math.sin(t * 3.4 + seed) * height * 0.03;
    stemPts.push({ x, y });
  }
  strokes.push({
    d: smoothOpen(stemPts),
    width: 1.5,
    color: ink,
    opacity: 0.72,
    kind: 'branch',
    sway: 0,
  });

  const addLeaf = (x: number, y: number, angle: number, len: number, color: string, opacity: number) => {
    const w = len * rng.range(0.3, 0.46);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const tipX = x + dx * len;
    const tipY = y + dy * len;
    const midX = x + dx * len * 0.5;
    const midY = y + dy * len * 0.5;
    const nx = -dy * w;
    const ny = dx * w;
    strokes.push({
      d: `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${(midX + nx).toFixed(1)} ${(midY + ny).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(
        1
      )} Q ${(midX - nx).toFixed(1)} ${(midY - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} Z`,
      width: 0.45,
      color,
      opacity,
      kind: 'leaf',
      sway: rng.range(0.5, 1.6),
    });
  };

  const addFlower = (x: number, y: number, size: number) => {
    const petals = rng.int(4, 6);
    let d = '';
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + rng.range(-0.2, 0.2);
      d += `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + Math.cos(a) * size).toFixed(1)} ${(y + Math.sin(a) * size).toFixed(1)} `;
    }
    strokes.push({
      d: `${d}Z`,
      width: 0.45,
      color: terra,
      opacity: rng.range(0.45, 0.72),
      kind: 'flower',
      sway: rng.range(0.4, 1.2),
    });
  };

  const grow = (x: number, y: number, angle: number, length: number, depth: number, color: string) => {
    const steps = 7;
    const pts: Point[] = [{ x, y }];
    let cx = x;
    let cy = y;
    let a = angle;
    for (let i = 0; i < steps; i++) {
      a += rng.range(-0.1, 0.1);
      const step = length / steps;
      cx += Math.cos(a) * step;
      cy += Math.sin(a) * step;
      pts.push({ x: cx, y: cy });
    }
    strokes.push({
      d: smoothOpen(pts),
      width: Math.max(0.38, 1.45 - depth * 0.24),
      color,
      opacity: Math.max(0.32, 0.8 - depth * 0.08),
      kind: 'branch',
      sway: 0,
    });

    // leaves along the branch — the foliage is what makes it a specimen
    if (depth >= 1) {
      const [minLeaves, maxLeaves] = LEAF_DENSITY[depth] ?? [2, 4];
      const leafCount = rng.int(minLeaves, maxLeaves);
      for (let l = 0; l < leafCount; l++) {
        const idx = rng.int(1, pts.length - 1);
        const p = pts[idx];
        const la = a + rng.range(-1.25, 1.25) + (rng.chance(0.5) ? Math.PI : 0);
        const len = rng.range(5.5, 12) * (depth === 1 ? 1.2 : 0.92);
        addLeaf(
          p.x,
          p.y,
          la,
          len,
          rng.chance(0.16) ? terra : ink,
          rng.range(0.34, 0.72)
        );
      }
    }

    if (depth >= 2 && rng.chance(0.42)) {
      const p = pts[pts.length - 1];
      addFlower(p.x + rng.range(-4, 4), p.y + rng.range(-4, 4), rng.range(2.4, 4.6));
    }

    if (depth >= MAX_DEPTH) {
      // fine twigs at the extremities
      const twigCount = rng.int(2, 3);
      for (let t = 0; t < twigCount; t++) {
        const p = pts[pts.length - 1];
        const ta = a + rng.range(-1.5, 1.5);
        const tl = length * rng.range(0.3, 0.55);
        const tipX = p.x + Math.cos(ta) * tl;
        const tipY = p.y + Math.sin(ta) * tl;
        strokes.push({
          d: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${((p.x + tipX) / 2 + rng.range(-2, 2)).toFixed(1)} ${(
            (p.y + tipY) / 2 +
            rng.range(-2, 2)
          ).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
          width: 0.4,
          color: rng.chance(0.3) ? brown : ink,
          opacity: rng.range(0.3, 0.6),
          kind: 'branch',
          sway: 0,
        });
        const tuft = rng.int(2, 4);
        for (let f = 0; f < tuft; f++) {
          addLeaf(
            tipX + rng.range(-2.5, 2.5),
            tipY + rng.range(-2.5, 2.5),
            ta + rng.range(-1.1, 1.1),
            rng.range(3.4, 6.8),
            rng.chance(0.14) ? terra : ink,
            rng.range(0.3, 0.62)
          );
        }
      }
      if (rng.chance(0.4)) {
        strokes.push({
          d: `M ${pts[pts.length - 1].x.toFixed(1)} ${pts[pts.length - 1].y.toFixed(1)} m -0.85 0 a 0.85 0.85 0 1 0 1.7 0 a 0.85 0.85 0 1 0 -1.7 0`,
          width: 0.45,
          color: rng.chance(0.4) ? brown : ink,
          opacity: rng.range(0.35, 0.75),
          kind: 'dot',
          sway: 0,
        });
      }
      return;
    }

    const branchCount = depth === 0 ? rng.int(4, 5) : depth === 1 ? rng.int(3, 4) : rng.int(2, 3);
    for (let b = 0; b < branchCount; b++) {
      const t = rng.range(0.3, 0.95);
      const idx = Math.min(pts.length - 1, Math.floor(t * (pts.length - 1)));
      const p = pts[idx];
      const childAngle = a + rng.range(-0.95, 0.95) * (depth === 0 ? 1 : 0.78);
      const childLength = length * rng.range(0.46, 0.68);
      grow(p.x, p.y, childAngle, childLength, depth + 1, color);
    }
  };

  const top = stemPts[stemPts.length - 1];
  grow(0, -height * 0.4, -Math.PI / 2 + rng.range(-0.2, 0.2), height * 0.26, 0, ink);
  grow(top.x, top.y, -Math.PI / 2 + rng.range(-0.35, 0.35), height * 0.14, 1, ink);
  for (let i = 0; i < 4; i++) {
    const idx = rng.int(3, 20);
    const p = stemPts[idx];
    grow(
      p.x,
      p.y,
      -Math.PI / 2 + (i - 1.5) * rng.range(0.5, 0.9),
      height * rng.range(0.13, 0.21),
      1,
      rng.chance(0.28) ? brown : ink
    );
  }

  return strokes;
}
