# The Thread Archive

An immersive, vertically scrolling editorial portfolio — eight chapters bound by a
single continuous antique-gold thread that draws itself as you read.

> *an archive of becoming* · chapter 01 / 12

Built with **React 19 + TypeScript + Vite**, animated with **GSAP ScrollTrigger**,
illustrated entirely in code (SVG geometry, canvas particle systems, CSS texture).

---

## The chapters

| # | Chapter | Contains |
|---|---------|----------|
| i | **opening** | a hand-drawn circle, a terracotta star, a field of micro-marks |
| ii | **what i love** | an alphabet field, a portrait, a spiral, a figure, a blush band, a musical staff |
| iii | **what grows** | three botanical trees, a flock of 460 drifting marks, paper fragments |
| iv | **the sampler** | a 900×620 atlas of twelve distinct geometric patterns |
| v | **what i fear** | a double helix, a silhouette, a waveform, marginalia |
| vi | **the dark universe** | two orbital systems, three radial particle formations, a boat and a lantern |
| vii | **what becomes alive** | a 12×8 living grid of ninety-six unique symbols |
| viii | **still unfinished** | a final portrait, orbits, and a footer |

## The thread

One continuous path threads the whole document, rebuilt from anchor points measured
in the DOM and spline-interpolated, then revealed with `stroke-dasharray` /
`stroke-dashoffset` tied to scroll progress. Beads mark the passage of each
chapter. It passes both behind and in front of the illustrations.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build  →  dist/
npm run preview    # serve the production build
```

## Notes on the craft

- **Palette** — paper `#F2EFE5`, parchment `#EAE5D8`, blush `#E8D4CC`, sage `#DCE4D4`,
  terracotta `#B98275`, blue `#A6B8BD`, gold `#B6A47B`, charcoal `#20201D`, cream `#F1EBDD`.
  No neon, no saturated gradients, no gloss.
- **Type** — Cormorant Garamond for display, IBM Plex Mono for annotations, a
  handwritten face for the marginal notes. Lowercase, thin weights, wide tracking.
- **Motion** — every drawing reveals on scroll; the backdrop carries the colour
  script from paper to night and back; the night chapter's title inverts as the
  veil rises beneath it.
- **Reduced motion** — `prefers-reduced-motion: reduce` renders the finished
  state immediately: every drawing complete, every canvas painted, nothing moving.
- **Responsive** — the atlas recomposes from four columns to three to two; the
  living grid from twelve to six; the illustrations re-stage rather than shrink.
- **Performance** — heavy artwork is generated on demand and mounted only as it
  approaches the viewport; the paper grain is alpha speckle rather than a
  full-screen `mix-blend-mode` layer, which keeps compositing cheap.

## Structure

```
src/
  components/
    chapters/     one file per chapter
    art/          generated SVG — trees, atlas patterns, living symbols
    canvas/       particle systems (flock, radial formations)
  hooks/          useGsap, useReducedMotion, useNearViewport
  lib/            geometry, random, colors
  styles/         the whole visual system
```

---

*Everything here is drawn, not generated.*
