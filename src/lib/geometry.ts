import type { Rng } from './random';

export type Point = { x: number; y: number };

const TAU = Math.PI * 2;

/** A circle drawn by a tired but careful hand: wobbling radius + a real gap. */
export function irregularCircle(
  cx: number,
  cy: number,
  radius: number,
  options: {
    seed?: number;
    gapStart?: number; // radians
    gapEnd?: number; // radians
    wobble?: number;
    steps?: number;
  } = {}
): string {
  const { seed = 7, gapStart = -0.72, gapEnd = -0.42, wobble = 0.035, steps = 120 } = options;
  const rng = (function () {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();

  const points: Point[] = [];
  let angle = gapEnd;
  const total = TAU - (gapEnd - gapStart);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = angle + total * t;
    const r =
      radius *
      (1 + Math.sin(a * 3.1 + seed) * wobble * 0.6 + Math.sin(a * 5.7 + seed * 2.3) * wobble * 0.4 + (rng() - 0.5) * wobble * 0.35);
    points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return smoothClosed(points);
}

/** Open, uneven circle used for orbits and rings. */
export function openArc(
  cx: number,
  cy: number,
  radius: number,
  from: number,
  to: number,
  seed = 3,
  wobble = 0.02
): string {
  const rng = (function () {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const steps = Math.max(24, Math.round(((to - from) / TAU) * 90));
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    const r = radius * (1 + Math.sin(a * 2.3 + seed) * wobble + (rng() - 0.5) * wobble * 0.6);
    points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return smoothOpen(points);
}

/** Archimedean-ish spiral, hand drawn. */
export function spiralPath(
  cx: number,
  cy: number,
  radius: number,
  turns = 3.2,
  seed = 5,
  wobble = 0.03
): string {
  const rng = (function () {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const steps = Math.round(turns * 42);
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * TAU;
    const r = radius * t * (1 + Math.sin(a * 1.7 + seed) * wobble + (rng() - 0.5) * wobble * 0.5);
    points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return smoothOpen(points);
}

/** Catmull-Rom → cubic bezier, tension 0.5 = classic smooth spline. */
export function smoothOpen(points: Point[], closed = false, tension = 1): string {
  if (points.length < 2) return '';
  const p = points;
  const n = p.length;
  let d = `M ${round(p[0].x)} ${round(p[0].y)}`;
  const last = closed ? n : n - 1;

  for (let i = 0; i < last; i++) {
    // for open curves the end tangents are clamped — no wrap-around kinks
    const p0 = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)];
    const p1 = p[i % n];
    const p2 = p[(i + 1) % n];
    const p3 = closed ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d += ` C ${round(c1x)} ${round(c1y)}, ${round(c2x)} ${round(c2y)}, ${round(p2.x)} ${round(p2.y)}`;
  }
  if (closed) d += ' Z';
  return d;
}

export function smoothClosed(points: Point[], tension = 1): string {
  return smoothOpen(points, true, tension);
}

/** Catmull-Rom spline through arbitrary route points (used by the golden thread). */
export function splineThrough(points: Point[], tension = 0.92): string {
  if (points.length < 2) return '';
  let d = `M ${round(points[0].x)} ${round(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d += ` C ${round(c1x)} ${round(c1y)}, ${round(c2x)} ${round(c2y)}, ${round(p2.x)} ${round(p2.y)}`;
  }
  return d;
}

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Four-point sparkle / star used as a quiet accent. */
export function fourPointStar(cx: number, cy: number, size: number, inner = 0.18): string {
  const s = size;
  const i = s * inner;
  return [
    `M ${round(cx)} ${round(cy - s)}`,
    `Q ${round(cx + i * 0.7)} ${round(cy - i * 0.7)} ${round(cx + s)} ${round(cy)}`,
    `Q ${round(cx + i * 0.7)} ${round(cy + i * 0.7)} ${round(cx)} ${round(cy + s)}`,
    `Q ${round(cx - i * 0.7)} ${round(cy + i * 0.7)} ${round(cx - s)} ${round(cy)}`,
    `Q ${round(cx - i * 0.7)} ${round(cy - i * 0.7)} ${round(cx)} ${round(cy - s)}`,
    'Z',
  ].join(' ');
}

/** Tiny leaf shape used by the botanical chapter. */
export function leafPath(x: number, y: number, angle: number, length: number, width: number): string {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tipX = x + cos * length;
  const tipY = y + sin * length;
  const midX = x + cos * length * 0.5;
  const midY = y + sin * length * 0.5;
  const nx = -sin * width;
  const ny = cos * width;
  return [
    `M ${round(x)} ${round(y)}`,
    `Q ${round(midX + nx)} ${round(midY + ny)} ${round(tipX)} ${round(tipY)}`,
    `Q ${round(midX - nx)} ${round(midY - ny)} ${round(x)} ${round(y)}`,
    'Z',
  ].join(' ');
}

/** Sine ribbon, used for the double helix and waveforms. */
export function sinePath(
  x0: number,
  x1: number,
  amplitude: number,
  cycles: number,
  phase: number,
  y0: number,
  steps = 90
): string {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + Math.sin(phase + t * cycles * TAU) * amplitude;
    points.push({ x, y });
  }
  return smoothOpen(points);
}

/** Vertical sine ribbon — a strand that descends while it weaves sideways. */
export function sineVertical(
  cx: number,
  y0: number,
  y1: number,
  amplitude: number,
  cycles: number,
  phase: number,
  steps = 160
): string {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = cx + Math.sin(phase + t * cycles * TAU) * amplitude;
    const y = y0 + (y1 - y0) * t;
    points.push({ x, y });
  }
  return smoothOpen(points);
}

export function seededJitter(rng: Rng, amount: number): number {
  return (rng.next() - 0.5) * amount;
}
