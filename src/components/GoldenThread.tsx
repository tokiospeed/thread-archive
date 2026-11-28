import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splineThrough, type Point } from '../lib/geometry';

gsap.registerPlugin(ScrollTrigger);

type Marker = { el: SVGCircleElement; at: number };

/**
 * THE THREAD — one continuous antique-gold path that travels from the opening
 * circle to the final portrait. Its geometry is rebuilt from anchor points
 * placed inside each chapter, so the route stays organic at every viewport.
 */
export default function GoldenThread({
  rootRef,
  reducedMotion,
}: {
  rootRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const markersRef = useRef<SVGGElement>(null);
  const lengthRef = useRef(0);
  const progressRef = useRef(0);
  const markersRefData = useRef<Marker[]>([]);
  const frameRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!root || !svg || !path) return;

    if (reducedMotion) progressRef.current = 1;

    const build = () => {
      const rootRect = root.getBoundingClientRect();
      const anchors = Array.from(root.querySelectorAll<HTMLElement>('[data-thread]'));
      const points: Point[] = [];

      anchors.forEach((anchor) => {
        const r = anchor.getBoundingClientRect();
        points.push({
          x: r.left - rootRect.left + r.width / 2,
          y: r.top - rootRect.top + r.height / 2,
        });
      });

      points.sort((a, b) => a.y - b.y);
      if (points.length < 2) return;

      // Wobble the control points a touch so the route never feels mechanical.
      const organic = points.map((p, i) => ({
        x: p.x + Math.sin(i * 1.7) * 6,
        y: p.y + Math.cos(i * 2.1) * 4,
      }));

      const d = splineThrough(organic, 0.9);
      path.setAttribute('d', d);
      svg.setAttribute('viewBox', `0 0 ${rootRect.width} ${rootRect.height}`);
      svg.setAttribute('width', String(rootRect.width));
      svg.setAttribute('height', String(rootRect.height));

      const length = path.getTotalLength();
      lengthRef.current = length;
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length * (1 - (reducedMotion ? 1 : 0.025))}`;
      // Tiny luminous beads that wake up sequentially along the route.
      const group = markersRef.current;
      if (group) {
        group.innerHTML = '';
        const count = Math.max(18, Math.min(70, Math.round(length / 150)));
        const data: Marker[] = [];
        for (let i = 0; i < count; i++) {
          const at = ((i + 0.5) / count) * length;
          const p = path.getPointAtLength(at);
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', String(p.x));
          c.setAttribute('cy', String(p.y));
          c.setAttribute('r', '1.5');
          c.setAttribute('class', 'thread-bead');
          c.setAttribute('opacity', '0');
          group.appendChild(c);
          data.push({ el: c, at });
        }
        markersRefData.current = data;
      }
      paint();
    };

    const paint = () => {
      const length = lengthRef.current;
      if (!length) return;
      const p = progressRef.current;
      path.style.strokeDashoffset = `${length * (1 - p)}`;
      markersRefData.current.forEach((m) => {
        const visible = p * length > m.at ? 1 : 0;
        m.el.setAttribute('opacity', visible ? '0.85' : '0');
      });
    };

    build();

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: () => ScrollTrigger.maxScroll(window),
      onUpdate: (self) => {
        const raw = self.progress;
        progressRef.current = reducedMotion ? 1 : 0.025 + raw * 0.975;
        if (!frameRef.current) {
          frameRef.current = requestAnimationFrame(() => {
            frameRef.current = 0;
            paint();
          });
        }
      },
    });

    const observer = new ResizeObserver(() => build());
    observer.observe(root);
    window.addEventListener('resize', build);

    return () => {
      trigger.kill();
      observer.disconnect();
      window.removeEventListener('resize', build);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [rootRef, reducedMotion]);

  return (
    <div className="thread-layer" aria-hidden="true">
      <svg ref={svgRef} className="thread-svg" xmlns="http://www.w3.org/2000/svg">
        <path
          ref={pathRef}
          className="thread-path"
          fill="none"
          stroke="var(--gold)"
          strokeWidth={1}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <g ref={markersRef} className="thread-beads" />
      </svg>
    </div>
  );
}
