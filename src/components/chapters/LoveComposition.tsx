import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createRng } from '../../lib/random';
import { spiralPath } from '../../lib/geometry';
import { revealAll } from '../../hooks/useGsap';

gsap.registerPlugin(ScrollTrigger);

const ALPHABET_ROWS = [
  'abcdefghijkl',
  'mnopqrstuvw',
  'abcdefghijklm',
  'nopqrstuvwx',
  'abcdefghij',
  'mnopqrstuvwxy',
  'abcdefghijklmno',
  'pqrstuvwxyz',
  'abcdefghijkl',
  'mnopqrstuvw',
];

const ACCENTS = new Set(['m', 'q', 'w', 'z', 'e', 's', 'x', 'r']);

export default function LoveComposition({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);
  const letters = useMemo(() => {
    const rng = createRng(404);
    return ALPHABET_ROWS.map((row, r) =>
      row.split('').map((ch, c) => ({
        ch,
        key: `${r}-${c}`,
        accent: ACCENTS.has(ch) && (r + c) % 3 === 0,
        blue: ACCENTS.has(ch) && (r + c) % 5 === 0,
        delay: `${(rng.next() * 6).toFixed(2)}s`,
        drift: `${(rng.next() * 1.8 - 0.9).toFixed(2)}px`,
      }))
    );
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      revealAll(scope);
      return;
    }

    const ctx = gsap.context(() => {
      const portrait = scope.querySelector<SVGPathElement>('.love-portrait-line');
      const figure = scope.querySelector<SVGPathElement>('.love-figure-line');
      const spiral = scope.querySelector<SVGPathElement>('.love-spiral-line');
      [portrait, figure, spiral].forEach((p) => {
        if (!p) return;
        p.setAttribute('pathLength', '1');
        gsap.fromTo(
          p,
          { strokeDasharray: '1', strokeDashoffset: '1' },
          {
            strokeDashoffset: 0,
            duration: 2.2,
            ease: 'power1.inOut',
            scrollTrigger: { trigger: scope, start: 'top 70%', toggleActions: 'play none none reverse' },
          }
        );
      });

      const notes = gsap.utils.toArray<SVGGElement>('.love-note', scope);
      notes.forEach((n, i) => {
        gsap.fromTo(
          n,
          { opacity: 0, y: -6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: i * 0.22,
            ease: 'power2.out',
            scrollTrigger: { trigger: scope, start: 'top 62%', toggleActions: 'play none none reverse' },
          }
        );
      });
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="chapter-love"
      className="chapter chapter--love"
      data-chapter="chapter-love"
      data-bg="true"
      data-bg-from="#F2EFE5"
      data-bg-to="#E8D4CC"
      data-bg-a="0.18"
      data-bg-b="0.66"
      data-veil-to="0"
      ref={scopeRef}
    >
      <div className="love-upper">
        <p className="love-caption love-caption--top">a list, loosely kept</p>

        <div className="love-alphabet" aria-label="an alphabet field">
          {letters.map((row, r) => (
            <div className="love-alphabet-row" key={r}>
              {row.map((l) => (
                <span
                  key={l.key}
                  className={`love-letter${l.accent ? ' is-terracotta' : ''}${l.blue ? ' is-blue' : ''}`}
                  style={{ animationDelay: l.delay, '--drift': l.drift } as React.CSSProperties}
                >
                  {l.ch}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div className="love-art love-art--spiral" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <path className="love-spiral-line" d={spiralPath(60, 60, 46, 3.1, 33, 0.05)} />
            <path className="love-spiral-line love-spiral-line--2" d={spiralPath(60, 60, 22, 2.2, 71, 0.08)} />
          </svg>
        </div>

        <div className="love-art love-art--portrait" aria-hidden="true">
          <svg viewBox="0 0 120 160">
            <path
              className="love-portrait-line"
              d="M 74 18 C 98 26 104 52 96 72 C 90 88 80 94 80 106 C 80 118 92 122 94 134 C 95 144 86 151 70 151 M 74 18 C 58 20 48 34 46 50 M 52 62 C 58 59 66 60 70 64 M 62 84 C 68 87 76 86 80 82 M 40 98 C 46 112 56 120 72 122"
            />
          </svg>
        </div>

        <div className="love-art love-art--figure" aria-hidden="true">
          <svg viewBox="0 0 80 130">
            <path className="love-figure-line" d="M 40 12 C 48 12 52 18 50 25 C 48 31 43 34 39 33 M 39 35 C 30 47 26 60 25 74 M 39 36 C 48 45 55 56 57 68 M 25 74 L 23 104 M 25 76 L 35 98 M 57 68 L 58 94 M 23 104 L 15 122 M 23 104 L 31 121" />
          </svg>
        </div>

        <p className="love-caption love-caption--side">fragments of affection</p>
      </div>

      <div className="love-band">
        <h2 className="love-title" data-fade>
          what i love
        </h2>

        <div className="love-staff" aria-hidden="true">
          <svg viewBox="0 0 1200 150" preserveAspectRatio="none">
            <g className="love-staff-lines">
              {[30, 48, 66, 84, 102].map((y) => (
                <line key={y} x1="0" y1={y} x2="1200" y2={y} />
              ))}
            </g>
            <g className="love-notes">
              <g transform="translate(140 48)">
                <g className="love-note">
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" transform="rotate(-18)" />
                  <line x1="5" y1="-2" x2="5" y2="-28" />
                </g>
              </g>
              <g transform="translate(228 30)">
                <g className="love-note">
                  <ellipse cx="0" cy="0" rx="5.4" ry="4" transform="rotate(-18)" />
                  <line x1="4.4" y1="-2" x2="4.4" y2="-26" />
                </g>
              </g>
              <g transform="translate(392 66)">
                <g className="love-note love-note--terracotta">
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" transform="rotate(-18)" />
                  <line x1="5" y1="-2" x2="5" y2="-30" />
                  <path d="M 5 -28 q 8 4 4 12" fill="none" />
                </g>
              </g>
              <g transform="translate(512 84)">
                <g className="love-note">
                  <ellipse cx="0" cy="0" rx="5.6" ry="4.1" transform="rotate(-18)" />
                  <line x1="4.8" y1="-2" x2="4.8" y2="-24" />
                </g>
              </g>
              <g transform="translate(676 48)">
                <g className="love-note love-note--terracotta">
                  <ellipse cx="0" cy="0" rx="6" ry="4.3" transform="rotate(-18)" />
                  <line x1="5" y1="-2" x2="5" y2="-28" />
                </g>
              </g>
              <g transform="translate(802 30)">
                <g className="love-note">
                  <ellipse cx="0" cy="0" rx="5.2" ry="3.9" transform="rotate(-18)" />
                  <line x1="4.2" y1="-2" x2="4.2" y2="-25" />
                </g>
              </g>
              <g transform="translate(946 66)">
                <g className="love-note love-note--terracotta">
                  <ellipse cx="0" cy="0" rx="5.8" ry="4.1" transform="rotate(-18)" />
                  <line x1="4.8" y1="-2" x2="4.8" y2="-27" />
                </g>
              </g>
              <g transform="translate(1078 84)">
                <g className="love-note">
                  <ellipse cx="0" cy="0" rx="5.5" ry="4" transform="rotate(-18)" />
                  <line x1="4.6" y1="-2" x2="4.6" y2="-25" />
                </g>
              </g>
            </g>
            <g className="love-scribbles">
              <path d="M 300 118 q 14 -8 24 2 q 10 9 -4 12 q -12 3 -8 -7" />
              <path d="M 840 126 q 18 -6 30 4 q 8 7 -6 9 q -11 1 -9 -6" />
              <path d="M 600 132 q 9 -5 16 1" />
            </g>
          </svg>
        </div>
      </div>

      <i className="thread-node" data-thread style={{ left: '55%', top: '8%' }} />
      <i className="thread-node" data-thread style={{ left: '66%', top: '30%' }} />
      <i className="thread-node" data-thread style={{ left: '44%', top: '58%' }} />
      <i className="thread-node" data-thread style={{ left: '57%', top: '82%' }} />
      <i className="thread-node" data-thread style={{ left: '47%', top: '97%' }} />
    </section>
  );
}
