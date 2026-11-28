import { useEffect, useRef } from 'react';
import { createRng, noise1D } from '../../lib/random';

type Particle = {
  t: number;
  offset: number;
  size: number;
  phase: number;
  speed: number;
  tone: number;
  curve: number;
};

const TONES = [
  'rgba(32,32,29,',
  'rgba(32,32,29,',
  'rgba(185,130,117,',
  'rgba(166,184,189,',
  'rgba(138,120,98,',
];

/**
 * A flock of 400+ tiny organic marks drifting diagonally from upper-left to
 * lower-right. Cursor proximity nudges individual particles without ever
 * dissolving the formation.
 */
export default function ParticleFlock({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createRng(2024);
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let running = true;
    const pointer = { x: -9999, y: -9999, active: false };
    const drift = noise1D(88, 0.004);
    const drift2 = noise1D(412, 0.006);

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 190 : width < 1024 ? 320 : 460;
      particles = Array.from({ length: count }, () => ({
        t: rng.next(),
        offset: ((rng.next() + rng.next() + rng.next()) / 3 - 0.5) * 2,
        size: rng.range(1.6, 5.2),
        phase: rng.range(0, Math.PI * 2),
        speed: rng.range(0.004, 0.016),
        tone: rng.int(0, TONES.length - 1),
        curve: rng.range(-0.9, 0.9),
      }));
    };

    const spine = (t: number) => {
      const x = width * (0.02 + 0.96 * t) + Math.sin(t * 4.6) * width * 0.035;
      const y = height * (0.04 + 0.9 * t) + Math.cos(t * 3.2 + 0.4) * height * 0.05;
      return { x, y };
    };

    const paint = (time: number) => {
      const seconds = time / 1000;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.t += p.speed * 0.0032;
        if (p.t > 1.02) p.t -= 1.04;

        const spread = 26 + height * 0.62 * Math.pow(p.t, 1.05);
        const base = spine(p.t);
        const tangent = spine(Math.min(1, p.t + 0.01));
        const angle = Math.atan2(tangent.y - base.y, tangent.x - base.x) + Math.PI / 2;

        const wobble = drift(p.t * 320 + i * 3.7) * 34 + Math.sin(seconds * 0.6 + p.phase) * 9;
        let off = p.offset * spread * 0.5 + wobble;

        let x = base.x + Math.cos(angle) * off;
        let y = base.y + Math.sin(angle) * off;

        // cursor repulsion — gentle, local, never breaking formation
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 120;
          if (dist < radius && dist > 0.001) {
            const force = (1 - dist / radius) ** 2 * 26;
            x += (dx / dist) * force;
            y += (dy / dist) * force;
          }
        }

        const alpha = 0.18 + 0.5 * (1 - Math.abs(p.offset) * 0.6);
        ctx.strokeStyle = `${TONES[p.tone]}${alpha.toFixed(3)})`;
        ctx.lineWidth = p.size > 3.6 ? 0.9 : 0.72;
        ctx.lineCap = 'round';
        const len = p.size * (1.7 + Math.abs(p.curve) * 1.2);
        const dir = angle + Math.PI / 2 + p.curve * 0.5;
        const ex = x + Math.cos(dir) * len;
        const ey = y + Math.sin(dir) * len;
        const mx = (x + ex) / 2 - Math.sin(dir) * len * 0.18;
        const my = (y + ey) / 2 + Math.cos(dir) * len * 0.18;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();
      }
    };

    const render = (time: number) => {
      if (!running) return;
      paint(time);
      raf = requestAnimationFrame(render);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    build();
    const observer = new ResizeObserver(() => {
      build();
      if (reducedMotion) paint(performance.now());
    });
    observer.observe(wrap);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', onPointerLeave);

    if (reducedMotion) {
      // one static frame, still beautiful
      paint(performance.now());
      running = false;
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  return (
    <div className="flock" ref={wrapRef}>
      <canvas ref={canvasRef} className="flock-canvas" />
    </div>
  );
}
