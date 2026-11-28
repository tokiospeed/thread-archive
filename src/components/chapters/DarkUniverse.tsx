import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawIn, fadeIn, revealAll } from '../../hooks/useGsap';
import { useNearViewport } from '../../hooks/useNearViewport';
import { openArc, fourPointStar } from '../../lib/geometry';
import { createRng } from '../../lib/random';
import RadialParticleSystem from '../canvas/RadialParticleSystem';

gsap.registerPlugin(ScrollTrigger);

function buildOrbit(seed: number, radius: number) {
  const rng = createRng(seed);
  const rings: { d: string; opacity: number; width: number }[] = [];
  const count = rng.int(5, 8);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.24 + (i / count) * 0.86);
    const from = rng.range(0, Math.PI * 2);
    const sweep = rng.range(2.6, 5.7);
    rings.push({
      d: openArc(0, 0, r, from, from + sweep, seed + i * 13, 0.018),
      opacity: rng.range(0.24, 0.58),
      width: rng.range(0.5, 0.85),
    });
  }
  return rings;
}

function buildLights(seed: number, radius: number) {
  const rng = createRng(seed);
  return Array.from({ length: 26 }, () => ({
    angle: rng.range(0, Math.PI * 2),
    r: rng.range(radius * 0.16, radius),
    size: rng.range(0.6, 1.5),
    opacity: rng.range(0.2, 0.75),
  }));
}

function buildStars(seed: number, count: number, radius: number) {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const a = rng.range(0, Math.PI * 2);
    const r = rng.range(radius * 0.3, radius);
    return {
      d: fourPointStar(Math.cos(a) * r, Math.sin(a) * r, rng.range(1.5, 3.4), 0.26),
      opacity: rng.range(0.22, 0.58),
    };
  });
}

export default function DarkUniverse({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);
  const orbitARef = useRef<SVGSVGElement>(null);
  const orbitBRef = useRef<SVGSVGElement>(null);
  const [nearRef, near] = useNearViewport<HTMLDivElement>('120%');

  const ringsA = useMemo(() => buildOrbit(17, 190), []);
  const ringsB = useMemo(() => buildOrbit(53, 230), []);
  const lightsA = useMemo(() => buildLights(29, 185), []);
  const lightsB = useMemo(() => buildLights(71, 222), []);
  const starsA = useMemo(() => buildStars(97, 9, 195), []);
  const starsB = useMemo(() => buildStars(131, 11, 240), []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      revealAll(scope);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGGElement>('.dark-orbit', scope).forEach((orbit) => {
        gsap.fromTo(
          orbit,
          { opacity: 0, scale: 0.86, transformOrigin: '50% 50%' },
          {
            opacity: 1,
            scale: 1,
            duration: 2.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: scope, start: 'top 62%', toggleActions: 'play none none reverse' },
          }
        );
      });
      drawIn(scope.querySelector<HTMLElement>('.dark-boat')!, { trigger: scope, start: 'top 58%', stagger: 0.14, duration: 1.8 });
      fadeIn(scope, '[data-fade]', { trigger: scope, start: 'top 80%' });
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const a = orbitARef.current;
    const b = orbitBRef.current;
    if (!a || !b) return;

    const pointer = { x: 0.5, y: 0.5, active: false };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      const rect = scope.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / rect.width;
      pointer.y = (e.clientY - rect.top) / rect.height;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const tick = () => {
      const tx = pointer.active ? (pointer.x - 0.5) * 26 : 0;
      const ty = pointer.active ? (pointer.y - 0.5) * 20 : 0;
      a.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`;
      b.style.transform = `translate(${(-tx * 0.7).toFixed(2)}px, ${(-ty * 0.5).toFixed(2)}px)`;
      raf = requestAnimationFrame(tick);
    };

    scope.addEventListener('pointermove', onMove);
    scope.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      scope.removeEventListener('pointermove', onMove);
      scope.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section
      id="chapter-universe"
      className="chapter chapter--universe"
      data-chapter="chapter-universe"
      data-bg="true"
      data-bg-from="#EAE5D8"
      data-bg-to="#EAE5D8"
      data-bg-a="0"
      data-bg-b="1"
      data-veil-to="1"
      ref={scopeRef}
    >
      <p className="universe-eyebrow" data-fade>
        chapter vi — the long night
      </p>

      <div className="universe-particles" aria-hidden="true">
        <RadialParticleSystem reducedMotion={reducedMotion} />
      </div>

      <div className="universe-orbits" aria-hidden="true" ref={nearRef}>
        {near && (
          <>
            <svg className="dark-orbit dark-orbit--a" viewBox="-240 -240 480 480" ref={orbitARef}>
              <g className="dark-rings">
                {ringsA.map((r, i) => (
                  <path key={i} d={r.d} opacity={r.opacity} strokeWidth={r.width} />
                ))}
              </g>
              <g className="dark-ellipses">
                <ellipse rx="205" ry="72" transform="rotate(-18)" />
                <ellipse rx="176" ry="108" transform="rotate(26)" />
                <ellipse rx="150" ry="150" transform="rotate(-64)" />
              </g>
              <g className="dark-lights">
                {lightsA.map((l, i) => (
                  <circle
                    key={i}
                    cx={Math.cos(l.angle) * l.r}
                    cy={Math.sin(l.angle) * l.r}
                    r={l.size}
                    opacity={l.opacity}
                  />
                ))}
              </g>
              <g className="dark-stars">
                {starsA.map((s, i) => (
                  <path key={i} d={s.d} opacity={s.opacity} />
                ))}
              </g>
              <circle className="dark-core" r="2.2" />
            </svg>

            <svg className="dark-orbit dark-orbit--b" viewBox="-280 -280 560 560" ref={orbitBRef}>
              <g className="dark-rings">
                {ringsB.map((r, i) => (
                  <path key={i} d={r.d} opacity={r.opacity} strokeWidth={r.width} />
                ))}
              </g>
              <g className="dark-ellipses">
                <ellipse rx="242" ry="86" transform="rotate(14)" />
                <ellipse rx="204" ry="130" transform="rotate(-32)" />
                <ellipse rx="168" ry="168" transform="rotate(52)" />
              </g>
              <g className="dark-lights">
                {lightsB.map((l, i) => (
                  <circle
                    key={i}
                    cx={Math.cos(l.angle) * l.r}
                    cy={Math.sin(l.angle) * l.r}
                    r={l.size}
                    opacity={l.opacity}
                  />
                ))}
              </g>
              <g className="dark-stars">
                {starsB.map((s, i) => (
                  <path key={i} d={s.d} opacity={s.opacity} />
                ))}
              </g>
              <circle className="dark-core" r="2.6" />
            </svg>
          </>
        )}
      </div>

      <div className="universe-vessel" aria-hidden="true">
        <svg className="dark-boat" viewBox="0 0 620 300">
          <g className="vessel-orbits">
            <circle cx="310" cy="150" r="118" strokeDasharray="60 24 14 30" />
            <circle cx="310" cy="150" r="86" strokeDasharray="30 40 10 26" />
            <circle cx="310" cy="150" r="142" strokeDasharray="90 50" />
          </g>
          <g className="vessel-ground">
            <line x1="60" y1="226" x2="560" y2="226" />
          </g>
          <g className="vessel-boat">
            <path d="M 214 226 L 250 252 L 372 252 L 404 226" />
            <path d="M 250 252 L 250 260 L 372 260 L 372 252" />
            <path d="M 236 234 L 384 234" />
            <path d="M 318 252 L 318 208 L 322 202" />
          </g>
          <g className="vessel-person">
            <circle cx="286" cy="196" r="5.2" />
            <path d="M 286 202 L 286 224 M 286 208 L 276 216 M 286 208 L 296 214 M 286 224 L 278 234 M 286 224 L 294 234" />
          </g>
          <g className="vessel-lantern">
            <path d="M 322 202 L 322 190" />
            <path d="M 314 190 L 330 190 L 328 178 L 316 178 Z" />
            <circle className="lantern-glow" cx="322" cy="184" r="10" />
            <circle className="lantern-core" cx="322" cy="184" r="2.6" />
          </g>
        </svg>
        <h2 className="universe-title" data-fade>
          what i am for
        </h2>
        <p className="universe-note" data-fade>
          to keep a small light in an enormous field
        </p>
      </div>

      <i className="thread-node" data-thread style={{ left: '42%', top: '9%' }} />
      <i className="thread-node" data-thread style={{ left: '31%', top: '24%' }} />
      <i className="thread-node" data-thread style={{ left: '64%', top: '33%' }} />
      <i className="thread-node" data-thread style={{ left: '76%', top: '47%' }} />
      <i className="thread-node" data-thread style={{ left: '46%', top: '63%' }} />
      <i className="thread-node" data-thread style={{ left: '32%', top: '79%' }} />
      <i className="thread-node" data-thread style={{ left: '56%', top: '92%' }} />
      <i className="thread-node" data-thread style={{ left: '49%', top: '99%' }} />
    </section>
  );
}
