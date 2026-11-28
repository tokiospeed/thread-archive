import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawIn, fadeIn, revealAll } from '../../hooks/useGsap';
import { fourPointStar, irregularCircle, spiralPath } from '../../lib/geometry';

export default function FinalPortrait({ reducedMotion }: { reducedMotion: boolean }) {
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    if (reducedMotion) {
      revealAll(scope);
      return;
    }

    const ctx = gsap.context(() => {
      const portrait = scope.querySelector<HTMLElement>('.final-portrait');
      if (portrait) drawIn(portrait, { trigger: scope, start: 'top 62%', stagger: 0.16, duration: 2 });
      fadeIn(scope, '[data-fade]', { trigger: scope, start: 'top 80%', stagger: 0.1 });
    }, scope);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="chapter-unfinished"
      className="chapter chapter--unfinished"
      data-chapter="chapter-unfinished"
      data-bg="true"
      data-bg-from="#EAE5D8"
      data-bg-to="#F2EFE5"
      data-bg-a="0"
      data-bg-b="0.18"
      data-veil-to="0"
      ref={scopeRef}
    >
      <p className="final-eyebrow" data-fade>
        chapter viii — a page left open
      </p>

      <div className="final-portrait" aria-label="an illustrated circular portrait">
        <svg viewBox="0 0 360 360">
          <g className="final-orbits">
            <ellipse rx="142" ry="42" transform="rotate(-14 180 180)" />
            <ellipse rx="122" ry="66" transform="rotate(22 180 180)" />
            <ellipse rx="104" ry="104" transform="rotate(-52 180 180)" />
            <circle cx="180" cy="180" r="98" strokeDasharray="2 9" />
          </g>

          <path
            className="final-ring"
            data-draw
            d={irregularCircle(180, 180, 75, { seed: 313, gapStart: -2.55, gapEnd: -2.28, wobble: 0.028, steps: 150 })}
          />

          <path className="final-connector" d="M 180 254 C 178 232 182 208 180 186" />

          <g className="final-bust">
            <path data-draw d="M 144 132 C 142 112 154 99 176 99 C 199 99 210 113 207 133 C 205 150 194 156 193 167" />
            <path data-draw d="M 156 135 C 159 131 165 131 169 134" />
            <path data-draw d="M 187 134 C 191 130 197 132 200 136" />
            <path data-draw d="M 174 146 C 177 148 182 148 185 145" />
            <path data-draw d="M 159 163 C 163 180 174 189 193 190" />
            <path data-draw d="M 193 167 C 193 188 202 199 208 208" />
            <path data-draw d="M 136 212 C 142 190 158 178 175 178 C 194 178 213 191 220 213" />
            <path data-draw d="M 136 212 C 132 223 131 235 132 245 M 220 213 C 225 224 226 235 225 244" />
          </g>

          <g className="final-point">
            <circle cx="180" cy="184" r="1.9" />
            <path d={fourPointStar(180, 184, 7, 0.15)} />
          </g>

          <g className="final-marks">
            <path data-draw d="M 96 96 l 12 -5 M 100 92 l -4 12" />
            <path data-draw d="M 262 254 l 13 4 M 268 249 l 4 13" />
            <path data-draw d={spiralPath(262, 96, 16, 1.6, 44, 0.09)} />
          </g>
        </svg>
      </div>

      <h2 className="final-title" data-fade>
        still unfinished
      </h2>

      <div className="final-symbols" aria-hidden="true" data-fade>
        <svg viewBox="0 0 340 40">
          <g className="final-symbol-row">
            <circle cx="20" cy="20" r="8" />
            <path d="M 48 20 a 8 8 0 0 1 16 0" />
            <path d="M 86 28 L 94 12 L 102 28 Z" />
            <path d="M 126 12 L 126 28 M 120 20 L 132 20" />
            <path d="M 154 12 C 162 16 162 24 154 28" />
            <path d="M 174 12 C 166 16 166 24 174 28" />
            <circle cx="208" cy="20" r="4" />
            <circle cx="208" cy="20" r="9" strokeDasharray="2 4" />
            <path d="M 238 28 L 238 12 L 246 20 Z" />
            <path d="M 270 12 q 10 8 0 16" />
            <path d="M 294 12 q 10 8 0 16" />
            <path d="M 320 12 l 8 16 l -8 -6 l -8 6 Z" />
          </g>
        </svg>
      </div>

      <footer className="final-footer">
        <p className="final-footer-title" data-fade>
          THE THREAD ARCHIVE
        </p>
        <p className="final-footer-line" data-fade>
          An independent visual journal.
        </p>
        <p className="final-footer-line" data-fade>
          {/* replace the placeholders below with your own details */}
          <span className="final-footer-name">[YOUR NAME]</span>
        </p>
        <p className="final-footer-links" data-fade>
          <a href="mailto:[YOUR EMAIL]">[YOUR EMAIL]</a>
          <span className="footer-separator">·</span>
          <a href="[YOUR GITHUB URL]" target="_blank" rel="noreferrer">
            [YOUR GITHUB URL]
          </a>
          <span className="footer-separator">·</span>
          <a href="[YOUR SOCIAL URL]" target="_blank" rel="noreferrer">
            [YOUR SOCIAL URL]
          </a>
        </p>
        <p className="final-copyright" data-fade>
          © {new Date().getFullYear()} The Thread Archive — drawn, not generated.
        </p>
      </footer>

      <i className="thread-node" data-thread style={{ left: '42%', top: '22%' }} />
      <i className="thread-node" data-thread style={{ left: '52%', top: '36%' }} />
      <i className="thread-node" data-thread style={{ left: '50%', top: '52%' }} />
      <i className="thread-node" data-thread style={{ left: '47%', top: '74%' }} />
      <i className="thread-node" data-thread style={{ left: '51%', top: '96%' }} />
    </section>
  );
}
