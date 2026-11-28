import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { createRng } from '../../lib/random';
import { fourPointStar, irregularCircle, smoothOpen, type Point } from '../../lib/geometry';

type Mark = { d: string; opacity: number; width: number };

function buildMarks(seed: number, count: number, width: number, height: number): Mark[] {
  const rng = createRng(seed);
  const marks: Mark[] = [];

  for (let i = 0; i < count; i++) {
    // density grows towards the lower edge
    const density = Math.pow(rng.next(), 0.55);
    const y = height * (0.16 + density * 0.84);
    const x = rng.range(-20, width + 20);
    const kind = rng.next();
    const scale = 0.55 + (y / height) * 0.85;

    if (kind < 0.42) {
      const len = rng.range(3, 13) * scale;
      marks.push({
        d: `M ${x.toFixed(1)} ${y.toFixed(1)} l ${len.toFixed(1)} ${(rng.range(-1.1, 1.1)).toFixed(2)}`,
        opacity: rng.range(0.1, 0.3),
        width: 0.65,
      });
    } else if (kind < 0.74) {
      const pts: Point[] = [];
      const steps = 5;
      const amp = rng.range(1.2, 3.4) * scale;
      const len = rng.range(8, 22) * scale;
      for (let s = 0; s <= steps; s++) {
        pts.push({ x: x + (len * s) / steps, y: y + Math.sin(s * 1.5 + rng.next()) * amp * 0.4 });
      }
      marks.push({ d: smoothOpen(pts), opacity: rng.range(0.12, 0.32), width: 0.6 });
    } else if (kind < 0.88) {
      marks.push({
        d: `M ${x.toFixed(1)} ${y.toFixed(1)} m -0.4 0 a 0.4 0.4 0 1 0 0.8 0 a 0.4 0.4 0 1 0 -0.8 0`,
        opacity: rng.range(0.15, 0.36),
        width: 0.5,
      });
    } else {
      const h = rng.range(4, 9) * scale;
      marks.push({
        d: `M ${x.toFixed(1)} ${(y - h).toFixed(1)} q ${rng.range(-2, 2).toFixed(1)} ${h.toFixed(1)} 0 ${(h * 2).toFixed(1)}`,
        opacity: rng.range(0.08, 0.22),
        width: 0.55,
      });
    }
  }
  return marks;
}

export default function ChapterOpening({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);

  const marks = useMemo(() => buildMarks(101, 190, 1160, 520), []);
  const circleD = irregularCircle(60, 60, 52.5, { seed: 9, gapStart: -0.86, gapEnd: -0.5, wobble: 0.03, steps: 140 });
  const starD = fourPointStar(60, 60, 7.5, 0.16);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      const ring = scope.querySelector<SVGPathElement>('.opening-ring');
      const halo = scope.querySelector<SVGPathElement>('.opening-halo');
      [ring, halo].forEach((p) => {
        if (!p) return;
        p.setAttribute('pathLength', '1');
        p.style.strokeDasharray = '1';
        p.style.strokeDashoffset = '0';
      });
      const star = scope.querySelector<SVGGElement>('.opening-star');
      if (star) star.style.opacity = '1';
      return;
    }

    const ctx = gsap.context(() => {
      const ring = scope.querySelector<SVGPathElement>('.opening-ring');
      const star = scope.querySelector<SVGGElement>('.opening-star');
      const halo = scope.querySelector<SVGPathElement>('.opening-halo');

      if (ring) {
        ring.setAttribute('pathLength', '1');
        gsap.fromTo(
          ring,
          { strokeDasharray: '1', strokeDashoffset: '1' },
          { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: 0.35 }
        );
      }
      if (halo) {
        halo.setAttribute('pathLength', '1');
        gsap.fromTo(
          halo,
          { strokeDasharray: '1', strokeDashoffset: '1' },
          { strokeDashoffset: 0, duration: 2.4, ease: 'power1.inOut', delay: 0.1 }
        );
      }
      if (star) {
        gsap.fromTo(
          star,
          { opacity: 0, scale: 0.35, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, duration: 1.1, ease: 'power2.out', delay: 2.0 }
        );
      }
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="chapter-opening"
      className="chapter chapter--opening"
      data-chapter="chapter-opening"
      data-bg="true"
      data-bg-from="#F2EFE5"
      data-bg-to="#F2EFE5"
      data-bg-a="0"
      data-bg-b="1"
      data-veil-to="0"
      ref={scopeRef}
    >
      <p className="opening-label" data-fade>
        an archive of becoming
      </p>

      <div className="opening-mark-field" aria-hidden="true">
        <svg viewBox="0 0 1160 520" preserveAspectRatio="none">
          <g className="opening-marks">
            {marks.map((m, i) => (
              <path key={i} d={m.d} strokeWidth={m.width} opacity={m.opacity} />
            ))}
          </g>
        </svg>
      </div>

      <div className="opening-circle" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <path className="opening-halo" d={irregularCircle(60, 60, 58, { seed: 21, gapStart: -2.3, gapEnd: -2.05, wobble: 0.02 })} />
          <path className="opening-ring" d={circleD} />
          <g className="opening-star">
            <path d={starD} className="opening-star-mark" />
          </g>
        </svg>
      </div>

      <p className="opening-note opening-note--a">i. begin again</p>
      <p className="opening-note opening-note--b">sheet 01 / 08</p>

      <i className="thread-node" data-thread style={{ left: '50%', top: '43%' }} />
      <i className="thread-node" data-thread style={{ left: '43.5%', top: '68%' }} />
      <i className="thread-node" data-thread style={{ left: '53%', top: '96%' }} />
    </section>
  );
}
