import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useGsap(
  scope: React.RefObject<HTMLElement>,
  setup: (context: gsap.Context) => void,
  deps: React.DependencyList = []
) {
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const ctx = gsap.context(() => setupRef.current(ctx), el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Reveal helper — strokes inside `scope` marked with [data-draw] are drawn
 * when the scope enters the viewport.
 */
export function drawIn(
  scope: HTMLElement,
  options: { trigger?: Element; start?: string; stagger?: number; duration?: number } = {}
) {
  const trigger = options.trigger ?? scope;
  const paths = gsap.utils.toArray<SVGGeometryElement>('[data-draw]', scope);
  if (!paths.length) return;

  paths.forEach((p) => {
    p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1';
    p.style.strokeDashoffset = '1';
  });

  gsap.to(paths, {
    strokeDashoffset: 0,
    duration: options.duration ?? 1.8,
    stagger: options.stagger ?? 0.08,
    ease: 'power2.inOut',
    scrollTrigger: {
      trigger,
      start: options.start ?? 'top 78%',
      once: false,
      toggleActions: 'play none none reverse',
    },
  });
}

/** Fade + lift for editorial annotations. */
export function fadeIn(
  scope: HTMLElement,
  selector = '[data-fade]',
  options: { trigger?: Element; start?: string; stagger?: number; y?: number } = {}
) {
  const trigger = options.trigger ?? scope;
  const items = gsap.utils.toArray<HTMLElement>(selector, scope);
  if (!items.length) return;
  gsap.set(items, { opacity: 0, y: options.y ?? 10 });
  gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    stagger: options.stagger ?? 0.08,
    ease: 'power2.out',
    scrollTrigger: { trigger, start: options.start ?? 'top 82%', toggleActions: 'play none none reverse' },
  });
}

/**
 * Reduced-motion fallback: every drawing is already finished and every
 * annotation is already present. Nothing moves, but nothing is missing.
 */
export function revealAll(scope: HTMLElement) {
  const paths = gsap.utils.toArray<SVGGeometryElement>('[data-draw]', scope);
  paths.forEach((p) => {
    p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1';
    p.style.strokeDashoffset = '0';
  });

  const faded = gsap.utils.toArray<HTMLElement>(
    [
      '[data-fade]',
      '.pattern-cell',
      '.living-cell',
      '.love-note',
      '.fear-label',
      '.fear-side-fragment',
      '.fear-silhouette',
      '.tree',
      '.dark-orbit',
      '.alive-heading',
      '.opening-star',
    ].join(','),
    scope
  );
  gsap.set(faded, { clearProps: 'all' });
}
