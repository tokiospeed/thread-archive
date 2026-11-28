import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildSymbol } from '../art/symbols';
import { revealAll } from '../../hooks/useGsap';
import { useNearViewport } from '../../hooks/useNearViewport';
import RadialParticleSystem from '../canvas/RadialParticleSystem';

gsap.registerPlugin(ScrollTrigger);

const COLUMNS = 12;
const ROWS = 8;

export default function LivingPatternGrid({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellsRef = useRef<HTMLElement[]>([]);
  const [nearRef, near] = useNearViewport<HTMLDivElement>('120%');

  const symbols = useMemo(
    () => Array.from({ length: COLUMNS * ROWS }, (_, i) => buildSymbol(4100 + i * 13)),
    []
  );

  useEffect(() => {
    const scope = scopeRef.current;
    const grid = gridRef.current;
    if (!scope || !grid) return;

    if (reducedMotion) {
      revealAll(scope);
      gsap.set('.living-cell', { opacity: 1, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const cells = gsap.utils.toArray<HTMLElement>('.living-cell', grid);
      gsap.set(cells, { opacity: 0, scale: 0.72 });
      cells.forEach((cell, i) => {
        gsap.to(cell, {
          opacity: 1,
          scale: 1,
          duration: 0.9,
          delay: (i % COLUMNS) * 0.03 + Math.floor(i / COLUMNS) * 0.09,
          ease: 'back.out(1.4)',
          scrollTrigger: { trigger: grid, start: 'top 82%', toggleActions: 'play none none reverse' },
        });
      });

      gsap.fromTo(
        scope.querySelector('.alive-heading'),
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: { trigger: scope, start: 'top 78%', toggleActions: 'play none none reverse' },
        }
      );
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion) return;

    let raf = 0;
    let pointer = { x: -9999, y: -9999, active: false };

    const apply = () => {
      raf = 0;
      const cells = cellsRef.current;
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        if (!pointer.active) {
          cell.style.setProperty('--react-scale', '1');
          cell.style.setProperty('--react-rotate', '0deg');
          continue;
        }
        const r = cell.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const dist = Math.hypot(dx, dy);
        const radius = 110;
        if (dist < radius) {
          const k = 1 - dist / radius;
          cell.style.setProperty('--react-scale', (1 + k * 0.42).toFixed(3));
          cell.style.setProperty('--react-rotate', `${(dx * 0.16 * k).toFixed(2)}deg`);
        } else {
          cell.style.setProperty('--react-scale', '1');
          cell.style.setProperty('--react-rotate', '0deg');
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      pointer.active = false;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    grid.addEventListener('pointermove', onMove);
    grid.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      grid.removeEventListener('pointermove', onMove);
      grid.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  return (
    <section
      id="chapter-alive"
      className="chapter chapter--alive"
      data-chapter="chapter-alive"
      data-bg="true"
      data-bg-from="#EAE5D8"
      data-bg-to="#EAE5D8"
      data-bg-a="0"
      data-bg-b="0.44"
      data-veil-to="0"
      data-veil-a="0"
      data-veil-b="0.2"
      ref={scopeRef}
    >
      <div className="alive-strip" aria-hidden="true">
        <RadialParticleSystem reducedMotion={reducedMotion} variant="strip" />
      </div>

      <div className="alive-heading">
        <p className="alive-eyebrow">chapter vii — the practice of waking</p>
        <h2 className="alive-title">given time, every pattern practices becoming alive</h2>
      </div>

      <div className="living-grid" ref={(el) => { gridRef.current = el; nearRef.current = el; }} aria-label="a grid of living geometric marks">
        {near &&
          symbols.map((symbol, i) => (
            <div
              className={`living-cell${i % 17 === 0 ? ' living-cell--accent' : ''}`}
              key={i}
              ref={(el) => {
                if (el) cellsRef.current[i] = el;
              }}
            >
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <g
                  fill="none"
                  stroke={symbol.color}
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(24 24) scale(1) rotate(0) translate(-24 -24)"
                >
                  {symbol.elements}
                </g>
              </svg>
            </div>
          ))}
      </div>

      <p className="alive-caption">ninety-six small awakenings</p>

      <i className="thread-node" data-thread style={{ left: '38%', top: '12%' }} />
      <i className="thread-node" data-thread style={{ left: '62%', top: '34%' }} />
      <i className="thread-node" data-thread style={{ left: '42%', top: '58%' }} />
      <i className="thread-node" data-thread style={{ left: '58%', top: '80%' }} />
      <i className="thread-node" data-thread style={{ left: '49%', top: '97%' }} />
    </section>
  );
}
