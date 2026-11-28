import { useEffect, useRef, useState } from 'react';

/**
 * Reveal heavy artwork only as it approaches the viewport. Every composition
 * keeps its final size, so nothing shifts while the visitor scrolls.
 */
export function useNearViewport<T extends HTMLElement = HTMLElement>(rootMargin = '150%') {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, near] as const;
}
