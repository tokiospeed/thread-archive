import { useEffect, useRef } from 'react';
import { createRng } from '../../lib/random';

type Formation = {
  cx: number; // %
  cy: number; // %
  radius: number; // % of canvas min dimension
  layers: number;
  perLayer: number;
  phase: number;
  speed: number;
};

type Particle = {
  angle: number;
  radius: number;
  length: number;
  phase: number;
  speed: number;
  layer: number;
  tone: number;
};

const TONES = [
  'rgba(241,235,221,',
  'rgba(182,164,123,',
  'rgba(160,158,150,',
  'rgba(185,130,117,',
  'rgba(241,235,221,',
];

const FORMATIONS: Formation[] = [
  { cx: 30, cy: 24, radius: 15, layers: 5, perLayer: 86, phase: 0.3, speed: 0.5 },
  { cx: 71, cy: 31, radius: 18, layers: 5, perLayer: 96, phase: 1.9, speed: 0.36 },
  { cx: 47, cy: 58, radius: 12, layers: 4, perLayer: 74, phase: 3.4, speed: 0.62 },
];

/**
 * Three radial particle formations — concentric layers with staggered angular
 * offsets, breathing by a few pixels so they stay recognisable.
 */
export default function RadialParticleSystem({
  reducedMotion,
  variant = 'field',
}: {
  reducedMotion: boolean;
  variant?: 'field' | 'strip';
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createRng(variant === 'strip' ? 606 : 313);
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;

    const formations = FORMATIONS.map((formation) => {
      const particles: Particle[] = [];
      for (let layer = 0; layer < formation.layers; layer++) {
        const count = Math.round(formation.perLayer * (0.55 + layer * 0.16));
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + layer * 0.31 + rng.range(-0.09, 0.09);
          const t = (layer + 1) / formation.layers;
          particles.push({
            angle,
            radius: formation.radius * (0.22 + t * 0.78) * rng.range(0.9, 1.1),
            length: rng.range(1.4, 5.4),
            phase: rng.range(0, Math.PI * 2),
            speed: rng.range(0.4, 1.1),
            layer,
            tone: rng.int(0, TONES.length - 1),
          });
        }
      }
      return { formation, particles };
    });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (time: number) => {
      const seconds = time / 1000;
      ctx.clearRect(0, 0, width, height);
      const unit = Math.min(width, height);

      formations.forEach(({ formation, particles }) => {
        const cx = (formation.cx / 100) * width;
        const cy = (formation.cy / 100) * height;
        const base = (formation.radius / 100) * unit * (variant === 'strip' ? 0.8 : 1);

        particles.forEach((p) => {
          const breathe = Math.sin(seconds * p.speed * 0.6 + p.phase) * (1.6 + p.layer * 0.5);
          const r = (p.radius / 100) * unit * (variant === 'strip' ? 0.8 : 1) + breathe;
          const a = p.angle + Math.sin(seconds * 0.08 + p.phase) * 0.012;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          const len = p.length * (variant === 'strip' ? 0.8 : 1);
          const alpha = 0.18 + 0.42 * (1 - p.layer / formation.layers) + Math.sin(seconds * 0.9 + p.phase) * 0.06;

          ctx.strokeStyle = `${TONES[p.tone]}${Math.max(0.05, alpha).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a + 0.5) * len, y + Math.sin(a + 0.5) * len);
          ctx.stroke();
        });

        // delicate central point
        ctx.fillStyle = 'rgba(241,235,221,0.5)';
        ctx.beginPath();
        ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const render = (time: number) => {
      if (!running) return;
      paint(time);
      raf = requestAnimationFrame(render);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion) paint(performance.now());
    });
    observer.observe(wrap);

    if (reducedMotion) {
      paint(0);
      running = false;
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reducedMotion, variant]);

  return (
    <div className={`radial-system radial-system--${variant}`} ref={wrapRef}>
      <canvas ref={canvasRef} />
    </div>
  );
}
