import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawIn, fadeIn, revealAll } from '../../hooks/useGsap';
import { sineVertical } from '../../lib/geometry';
import { mixHex } from '../../lib/colors';

gsap.registerPlugin(ScrollTrigger);

const INTERSECTIONS = [
  { y: 30, label: 'n.01' },
  { y: 88, label: '± 0.42' },
  { y: 146, label: '∴' },
  { y: 204, label: 'x ↔ y' },
  { y: 262, label: '0.17' },
  { y: 320, label: 'n.06' },
  { y: 378, label: '∞?' },
];

export default function HelixIllustration({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    // The title has to survive the night arriving underneath it. Rather than
    // blending the whole page with `mix-blend-mode`, the title is tinted from
    // charcoal to cream over exactly the same window in which the backdrop's
    // veil rises — cheap, precise, and it still reads as an inversion.
    const title = scope.querySelector<HTMLElement>('.fear-title');
    const veilA = parseFloat(scope.dataset.veilA ?? '0.7');
    const veilB = parseFloat(scope.dataset.veilB ?? '0.96');
    const tint = (progress: number) => {
      if (!title) return;
      const t = Math.min(1, Math.max(0, (progress - veilA) / (veilB - veilA)));
      // a quick, decisive flip keeps the letterform legible throughout
      const eased = t < 0.46 ? 0 : t > 0.54 ? 1 : (t - 0.46) / 0.08;
      title.style.color = mixHex('#20201D', '#F1EBDD', eased);
    };

    const tintTrigger = ScrollTrigger.create({
      trigger: scope,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => tint(self.progress),
      onRefresh: (self) => tint(self.progress),
    });

    if (reducedMotion) {
      revealAll(scope);
      tint(tintTrigger.progress);
      return () => tintTrigger.kill();
    }

    const ctx = gsap.context(() => {
      const helix = scope.querySelector<HTMLElement>('.fear-helix');
      if (helix) {
        drawIn(helix, { trigger: scope, start: 'top 62%', stagger: 0.3, duration: 2.4 });
      }
      fadeIn(scope, '.fear-label', { trigger: scope, start: 'top 60%', stagger: 0.16, y: 4 });
      fadeIn(scope, '.fear-side-fragment', { trigger: scope, start: 'top 70%', stagger: 0.12, y: 8 });
      fadeIn(scope, '.fear-silhouette', { trigger: scope, start: 'top 68%', y: 14 });
      fadeIn(scope, '[data-fade]', { trigger: scope, start: 'top 85%' });
    }, scope);

    return () => {
      ctx.revert();
      tintTrigger.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      id="chapter-fear"
      className="chapter chapter--fear"
      data-chapter="chapter-fear"
      data-bg="true"
      data-bg-from="#F2EFE5"
      data-bg-to="#EAE5D8"
      data-bg-a="0"
      data-bg-b="0.12"
      data-veil-to="1"
      data-veil-a="0.7"
      data-veil-b="0.96"
      ref={scopeRef}
    >
      <p className="fear-eyebrow" data-fade>
        chapter v — a private notation
      </p>

      <div className="fear-helix" aria-label="an interwoven double helix drawing">
        <svg viewBox="0 0 320 440">
          <g className="fear-rings">
            <circle cx="160" cy="210" r="168" />
            <circle cx="160" cy="210" r="138" />
            <circle cx="160" cy="210" r="108" />
          </g>

          <g className="fear-rungs">
            {INTERSECTIONS.map((p, i) => (
              <line key={i} x1={160 - 52} y1={p.y} x2={160 + 52} y2={p.y} />
            ))}
          </g>

          <g className="fear-helix-lines">
            <path data-draw className="helix-line helix-line--terra" d={sineVertical(160, 30, 392, 52, 3.5, 0, 180)} />
            <path data-draw className="helix-line helix-line--blue" d={sineVertical(160, 30, 392, 52, 3.5, Math.PI, 180)} />
          </g>

          <g className="fear-nodes">
            {INTERSECTIONS.map((p, i) => (
              <circle key={i} cx="160" cy={p.y} r={i % 3 === 0 ? 2.6 : 1.7} />
            ))}
          </g>
        </svg>

        <div className="fear-annotations">
          {INTERSECTIONS.map((p, i) => (
            <span
              key={i}
              className="fear-label"
              style={{ top: `${(p.y / 440) * 100}%`, left: i % 2 === 0 ? '4%' : 'auto', right: i % 2 === 0 ? 'auto' : '3%' }}
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>

      <div className="fear-side fear-side--left">
        <p className="fear-side-fragment">
          i keep a record of the things
          <br />
          i cannot yet name.
        </p>
        <svg className="fear-diagram" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="42" />
          <path d="M 18 60 L 102 60 M 60 18 L 60 102" />
          <path d="M 60 60 m -9 0 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0" className="fear-diagram-dot" />
          <path d="M 34 34 L 86 86" className="fear-diagram-faint" />
        </svg>
      </div>

      <div className="fear-side fear-side--right">
        <svg className="fear-diagram" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M 20 92 q 30 -54 44 -18 q 10 26 36 -44" />
          <path d="M 20 100 L 100 100" className="fear-diagram-faint" />
          <circle cx="64" cy="74" r="3" className="fear-diagram-dot" />
        </svg>
        <p className="fear-side-fragment">
          the shape of a doubt:
          <br />
          two lines agreeing
          <br />
          to disagree.
        </p>
      </div>

      <div className="fear-figure" aria-hidden="true">
        <svg viewBox="0 0 260 300">
          <g className="fear-grid">
            {[40, 80, 120, 160, 200, 240].map((x) => (
              <line key={`v${x}`} x1={x} y1="20" x2={x} y2={x === 200 ? 210 : 270} />
            ))}
            {[60, 110, 160, 210, 260].map((y) => (
              <line key={`h${y}`} x1={y === 260 ? 20 : 60} y1={y} x2={y === 260 ? 190 : 240} y2={y} />
            ))}
          </g>
          <g className="fear-silhouette">
            <path d="M 130 44 C 146 44 156 56 154 72 C 153 84 146 88 146 96 M 114 70 C 112 84 116 92 130 97 M 130 97 C 112 104 102 120 100 140 C 98 158 102 174 100 190 M 130 97 C 148 104 158 120 160 140 C 162 158 158 176 160 192 M 100 190 L 98 226 M 160 192 L 162 228 M 114 138 C 126 146 138 146 148 138" />
          </g>
        </svg>
      </div>

      <div className="fear-wave" aria-hidden="true">
        <svg viewBox="0 0 620 80" preserveAspectRatio="none">
          <path d="M 0 40 L 42 40 L 52 24 L 64 56 L 76 34 L 88 40 L 130 40 L 140 14 L 152 64 L 166 40 L 210 40 L 220 30 L 232 50 L 244 40 L 300 40 L 312 18 L 324 60 L 338 40 L 392 40 L 404 32 L 416 48 L 428 40 L 486 40 L 496 22 L 508 58 L 522 40 L 570 40 L 582 33 L 594 47 L 606 40 L 620 40" />
        </svg>
      </div>

      <h2 className="fear-title" data-fade>
        what i fear
      </h2>

      <i className="thread-node" data-thread style={{ left: '50%', top: '12%' }} />
      <i className="thread-node" data-thread style={{ left: '41%', top: '30%' }} />
      <i className="thread-node" data-thread style={{ left: '60%', top: '46%' }} />
      <i className="thread-node" data-thread style={{ left: '44%', top: '68%' }} />
      <i className="thread-node" data-thread style={{ left: '55%', top: '86%' }} />
      <i className="thread-node" data-thread style={{ left: '48%', top: '97%' }} />
    </section>
  );
}
