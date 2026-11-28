import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createRng } from '../../lib/random';
import { spiralPath } from '../../lib/geometry';
import { revealAll } from '../../hooks/useGsap';
import { useNearViewport } from '../../hooks/useNearViewport';
import { generateTree, type TreeStroke } from '../art/BotanicalTree';
import ParticleFlock from '../canvas/ParticleFlock';

gsap.registerPlugin(ScrollTrigger);

function Tree({ strokes, height, className }: { strokes: TreeStroke[]; height: number; className: string }) {
  return (
    <g className={className}>
      {strokes.map((s, i) =>
        s.kind === 'branch' ? (
          <path key={i} d={s.d} stroke={s.color} strokeWidth={s.width} opacity={s.opacity} fill="none" strokeLinecap="round" />
        ) : s.kind === 'leaf' ? (
          <path
            key={i}
            d={s.d}
            className="tree-leaf"
            style={{ animationDelay: `${(i % 17) * 0.31}s`, animationDuration: `${5 + (i % 5) * 0.7}s` }}
            stroke={s.color}
            strokeWidth={s.width}
            opacity={s.opacity}
            fill="none"
          />
        ) : s.kind === 'flower' ? (
          <path
            key={i}
            d={s.d}
            className="tree-leaf"
            style={{ animationDelay: `${(i % 11) * 0.4}s`, animationDuration: `${6 + (i % 4) * 0.8}s` }}
            stroke={s.color}
            strokeWidth={s.width}
            opacity={s.opacity}
            fill="none"
          />
        ) : (
          <path key={i} d={s.d} stroke={s.color} strokeWidth={s.width} opacity={s.opacity} fill="none" />
        )
      )}
    </g>
  );
}

function buildGrass(seed: number, width: number, count: number) {
  const rng = createRng(seed);
  const blades: { d: string; opacity: number; width: number }[] = [];
  for (let i = 0; i < count; i++) {
    const x = rng.range(-10, width + 10);
    const h = rng.range(10, 42);
    const bend = rng.range(-14, 14);
    blades.push({
      d: `M ${x.toFixed(1)} 0 C ${(x + bend * 0.4).toFixed(1)} ${(-h * 0.45).toFixed(1)} ${(x + bend * 0.8).toFixed(1)} ${(-h * 0.8).toFixed(1)} ${(x + bend).toFixed(1)} ${(-h).toFixed(1)}`,
      opacity: rng.range(0.24, 0.62),
      width: rng.range(0.5, 0.9),
    });
  }
  return blades;
}

export default function BotanicalChapter({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);
  const [nearRef, near] = useNearViewport<HTMLDivElement>('120%');

  const treeA = useMemo(() => generateTree(77, 300), []);
  const treeB = useMemo(() => generateTree(148, 390), []);
  const treeC = useMemo(() => generateTree(233, 258), []);
  const grass = useMemo(() => buildGrass(909, 1200, 96), []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      revealAll(scope);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGGElement>('.tree', scope).forEach((tree, i) => {
        gsap.fromTo(
          tree,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 1.8,
            delay: i * 0.12,
            ease: 'power2.out',
            scrollTrigger: { trigger: scope, start: 'top 62%', toggleActions: 'play none none reverse' },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-fade]', scope).forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power2.out',
            scrollTrigger: { trigger: scope, start: 'top 75%', toggleActions: 'play none none reverse' },
          }
        );
      });
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="chapter-grows"
      className="chapter chapter--grows"
      data-chapter="chapter-grows"
      data-bg="true"
      data-bg-from="#E8D4CC"
      data-bg-to="#DCE4D4"
      data-bg-a="0.22"
      data-bg-b="0.58"
      data-veil-to="0"
      ref={scopeRef}
    >
      <p className="grows-caption grows-caption--top" data-fade>
        chapter iii — a greenhouse without glass
      </p>

      <div className="botanical-canopy" aria-hidden="true" ref={nearRef}>
        {near && (
          <>
            <svg className="tree tree--left" viewBox="-150 -330 300 350">
              <Tree strokes={treeA} height={300} className="tree-inner tree-inner--a" />
            </svg>
            <svg className="tree tree--center" viewBox="-160 -420 320 440">
              <Tree strokes={treeB} height={390} className="tree-inner tree-inner--b" />
            </svg>
            <svg className="tree tree--right" viewBox="-150 -290 300 310">
              <Tree strokes={treeC} height={258} className="tree-inner tree-inner--c" />
            </svg>
          </>
        )}
      </div>

      <div className="botanical-field">
        <ParticleFlock reducedMotion={reducedMotion} />

        <figure className="paper-fragment paper-fragment--left" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <path d={spiralPath(60, 60, 42, 2.7, 61, 0.06)} />
            <path d="M 18 96 q 20 -10 40 0 q 20 10 44 -2" className="fragment-faint" />
          </svg>
        </figure>

        <figure className="paper-fragment paper-fragment--right" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <rect x="24" y="24" width="48" height="48" />
            <path d="M 24 60 L 48 24 L 72 60 L 48 84 Z" className="fragment-faint" />
            <circle cx="84" cy="32" r="9" />
            <path d="M 84 41 L 84 92" className="fragment-faint" />
          </svg>
        </figure>

        <p className="grows-caption grows-caption--field" data-fade>
          one motion, many small marks
        </p>
        <p className="grows-note grows-note--right" data-fade>
          seeds remember the wind
        </p>
      </div>

      <div className="botanical-grass" aria-hidden="true">
        <svg viewBox="0 0 1200 80" preserveAspectRatio="none">
          {grass.map((g, i) => (
            <path key={i} d={g.d} strokeWidth={g.width} opacity={g.opacity} />
          ))}
        </svg>
      </div>

      <i className="thread-node" data-thread style={{ left: '38%', top: '7%' }} />
      <i className="thread-node" data-thread style={{ left: '29%', top: '26%' }} />
      <i className="thread-node" data-thread style={{ left: '58%', top: '42%' }} />
      <i className="thread-node" data-thread style={{ left: '46%', top: '62%' }} />
      <i className="thread-node" data-thread style={{ left: '67%', top: '80%' }} />
      <i className="thread-node" data-thread style={{ left: '52%', top: '96%' }} />
    </section>
  );
}
