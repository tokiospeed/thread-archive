import { useEffect, useRef } from 'react';
import { mixHex } from '../lib/colors';

type ColorFrame = { y: number; color: string };
type AlphaFrame = { y: number; alpha: number };

const VEIL = '32,32,29';

function luminanceOf(rgb: string): number {
  const match = rgb.match(/(\d+(?:\.\d+)?)/g);
  if (!match || match.length < 3) return 240;
  const [r, g, b] = match.map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * One fixed backdrop that carries the whole archive's colour script.
 *
 * Two layers are composited: a soft paper palette that drifts between the
 * chapters, and a charcoal veil that rises for the night and dissolves again
 * afterwards. Because the veil is an alpha layer rather than a colour mix,
 * the paper never turns muddy on its way to black.
 */
export default function Backdrop({ rootRef }: { rootRef: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const colorFramesRef = useRef<ColorFrame[]>([]);
  const alphaFramesRef = useRef<AlphaFrame[]>([]);
  const rafRef = useRef(0);
  const toneRef = useRef('');

  useEffect(() => {
    const root = rootRef.current;
    const el = ref.current;
    if (!root || !el) return;

    const build = () => {
      const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-bg]'));
      const colorFrames: ColorFrame[] = [];
      const alphaFrames: AlphaFrame[] = [];
      let previousVeil = 0;

      chapters.forEach((chapter, index) => {
        const top = chapter.offsetTop;
        const height = Math.max(1, chapter.offsetHeight);
        const from = chapter.dataset.bgFrom || '#F2EFE5';
        const to = chapter.dataset.bgTo || from;
        const next = chapters[index + 1];
        const nextFrom = next?.dataset.bgFrom || to;

        const a = parseFloat(chapter.dataset.bgA ?? '0.08');
        const b = parseFloat(chapter.dataset.bgB ?? '0.92');
        const seam = next && nextFrom !== to ? Math.min(height * 0.28, 420) : 0;

        const startRamp = top + height * a;
        const endRamp = Math.min(top + height * b, top + height - seam);

        colorFrames.push({ y: top, color: from });
        colorFrames.push({ y: startRamp, color: from });
        colorFrames.push({ y: endRamp, color: to });
        colorFrames.push({ y: top + height, color: seam ? nextFrom : to });

        // the veil is a separate, alpha-only narrative
        const veilTo = parseFloat(chapter.dataset.veilTo ?? '0');
        const veilA = parseFloat(chapter.dataset.veilA ?? String(a));
        const veilB = parseFloat(chapter.dataset.veilB ?? String(b));
        alphaFrames.push({ y: top, alpha: previousVeil });
        alphaFrames.push({ y: top + height * veilA, alpha: previousVeil });
        alphaFrames.push({ y: top + height * veilB, alpha: veilTo });
        alphaFrames.push({ y: top + height, alpha: veilTo });
        previousVeil = veilTo;
      });

      colorFrames.sort((x, y) => x.y - y.y);
      alphaFrames.sort((x, y) => x.y - y.y);
      colorFramesRef.current = colorFrames;
      alphaFramesRef.current = alphaFrames;
    };

    const sampleColor = (scrollY: number): string => {
      const frames = colorFramesRef.current;
      if (!frames.length) return '#F2EFE5';
      if (scrollY <= frames[0].y) return frames[0].color;
      for (let i = 0; i < frames.length - 1; i++) {
        const a = frames[i];
        const b = frames[i + 1];
        if (scrollY >= a.y && scrollY <= b.y) {
          const span = b.y - a.y;
          const t = span <= 0 ? 0 : (scrollY - a.y) / span;
          return mixHex(a.color, b.color, t);
        }
      }
      return frames[frames.length - 1].color;
    };

    const sampleAlpha = (scrollY: number): number => {
      const frames = alphaFramesRef.current;
      if (!frames.length) return 0;
      if (scrollY <= frames[0].y) return frames[0].alpha;
      for (let i = 0; i < frames.length - 1; i++) {
        const a = frames[i];
        const b = frames[i + 1];
        if (scrollY >= a.y && scrollY <= b.y) {
          const span = b.y - a.y;
          const t = span <= 0 ? 0 : (scrollY - a.y) / span;
          return a.alpha + (b.alpha - a.alpha) * t;
        }
      }
      return frames[frames.length - 1].alpha;
    };

    let last = -1;
    const paint = () => {
      rafRef.current = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < 1) return;
      last = y;

      const color = sampleColor(y);
      const alpha = sampleAlpha(y);
      el.style.backgroundColor = color;
      el.style.backgroundImage = `linear-gradient(rgba(${VEIL},${alpha.toFixed(4)}), rgba(${VEIL},${alpha.toFixed(4)}))`;

      const tone = luminanceOf(mixHex(color, '#20201D', alpha)) < 118 ? 'dark' : 'light';
      if (tone !== toneRef.current) {
        toneRef.current = tone;
        document.documentElement.dataset.tone = tone;
      }
    };

    const onScroll = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(paint);
    };

    build();
    paint();

    const observer = new ResizeObserver(() => {
      build();
      paint();
    });
    observer.observe(root);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [rootRef]);

  return <div className="page-backdrop" ref={ref} aria-hidden="true" />;
}
