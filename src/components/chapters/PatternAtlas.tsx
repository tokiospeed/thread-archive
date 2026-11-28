import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawIn, fadeIn, revealAll } from '../../hooks/useGsap';
import { useNearViewport } from '../../hooks/useNearViewport';
import { spiralPath } from '../../lib/geometry';
import { PATTERNS } from '../art/patterns';

gsap.registerPlugin(ScrollTrigger);

export default function PatternAtlas({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);
  const [nearRef, near] = useNearViewport<HTMLDivElement>('120%');

  const cells = useMemo(
    () =>
      PATTERNS.map((pattern, index) => {
        const Component = pattern.Component;
        return (
          <figure
            className={`pattern-cell pattern-cell--${pattern.accent}${index % 4 === 2 ? ' pattern-cell--drift' : ''}`}
            role="listitem"
            key={pattern.key}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <Component seed={1000 + index * 37} />
            </svg>
            <figcaption className="pattern-meta">
              <span className="pattern-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="pattern-label">{pattern.name}</span>
            </figcaption>
          </figure>
        );
      }),
    []
  );

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      revealAll(scope);
      return;
    }

    const ctx = gsap.context(() => {
      const atlas = scope.querySelector<HTMLElement>('.atlas');
      if (atlas) {
        const cells = gsap.utils.toArray<HTMLElement>('.pattern-cell', atlas);
        gsap.set(cells, { opacity: 0 });
        cells.forEach((cell, i) => {
          drawIn(cell, { trigger: atlas, start: 'top 78%', stagger: 0.14, duration: 1.5 });
          gsap.to(cell, {
            opacity: 1,
            duration: 0.6,
            delay: i * 0.05,
            scrollTrigger: { trigger: atlas, start: 'top 80%', toggleActions: 'play none none reverse' },
          });
        });
      }
      fadeIn(scope, '[data-fade]', { trigger: scope, start: 'top 85%' });
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="chapter-sampler"
      className="chapter chapter--sampler"
      data-chapter="chapter-sampler"
      data-bg="true"
      data-bg-from="#DCE4D4"
      data-bg-to="#F2EFE5"
      data-bg-a="0"
      data-bg-b="0.15"
      data-veil-to="0"
      ref={scopeRef}
    >
      <header className="atlas-header">
        <p className="atlas-eyebrow" data-fade>
          chapter iv — index of practices
        </p>
        <h2 className="atlas-caption" data-fade>
          a sampler of everything i keep practicing
        </h2>
      </header>

      <div className="atlas" role="list" aria-label="a sampler of geometric patterns" ref={nearRef}>
        {near && cells}
      </div>

      <figure className="atlas-footprint" aria-hidden="true">
        <svg viewBox="0 0 220 150">
          <path data-draw d={spiralPath(110, 74, 62, 2.6, 314, 0.05)} />
          <path data-draw d="M 42 122 q 30 -14 62 -2 q 34 12 74 -6" className="atlas-footprint-faint" />
        </svg>
        <figcaption>an unfinished spiral, kept for later</figcaption>
      </figure>

      <i className="thread-node" data-thread style={{ left: '42%', top: '12%' }} />
      <i className="thread-node" data-thread style={{ left: '62%', top: '30%' }} />
      <i className="thread-node" data-thread style={{ left: '35%', top: '52%' }} />
      <i className="thread-node" data-thread style={{ left: '58%', top: '72%' }} />
      <i className="thread-node" data-thread style={{ left: '45%', top: '93%' }} />
    </section>
  );
}
