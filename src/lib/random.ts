/* Deterministic pseudo-random utilities.
 * Everything in the archive is generated, but generated *consistently* —
 * the same seed always yields the same hand-drawn-looking composition. */

export type Rng = {
  next: () => number;
  range: (min: number, max: number) => number;
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  chance: (probability: number) => boolean;
  sign: () => number;
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seed: number): Rng {
  const base = mulberry32(seed);
  const next = () => base();
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
    chance: (p) => next() < p,
    sign: () => (next() < 0.5 ? -1 : 1),
  };
}

/** Smooth value noise in 1D, used for organic drift of vector fields. */
export function noise1D(seed: number, scale = 1) {
  const rng = createRng(seed);
  const table = new Float32Array(256);
  for (let i = 0; i < table.length; i++) table[i] = rng.next() * 2 - 1;
  return (x: number) => {
    const t = x * scale;
    const i = Math.floor(t);
    const f = t - i;
    const a = table[((i % 256) + 256) % 256];
    const b = table[(((i + 1) % 256) + 256) % 256];
    const u = f * f * (3 - 2 * f);
    return a * (1 - u) + b * u;
  };
}
