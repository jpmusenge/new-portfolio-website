import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

// Top-left "page peel" (after hugorcd.com's London corner). Hovering the
// label folds the page's top-left corner back along the line x/a + y/b = 1,
// revealing a blueprint sheet with education details underneath.
//
// One progress value p (0 closed → 1 open) drives everything: the fold line
// scales with p, the blueprint is clipped to the triangle (0,0)(a,0)(0,b),
// and the flap is that triangle reflected across the fold.

const EDU = {
  school: 'Rust College',
  place: 'Holly Springs, Mississippi',
  founded: 'est. 1866',
  degree: 'B.S. Computer Science & Mathematics',
  classOf: 'May 2027',
  classShort: 'Class of 2027',
  gpa: '4.0',
  coursework: 'Abstract Algebra I & II, Advanced Calculus',
};

function foldSize(w: number, h: number) {
  return { A: Math.max(1000, w * 0.72), B: Math.max(560, h * 0.62) };
}

// Reflection of the origin across x/a + y/b = 1.
function reflectOrigin(a: number, b: number) {
  const d = a * a + b * b || 1;
  return { x: (2 * a * b * b) / d, y: (2 * a * a * b) / d };
}

export const EducationCorner: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const p = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ w: 1280, h: 800 });
  const closeTimer = useRef<number>();
  const openedAt = useRef(0);

  const sheetRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<SVGPolygonElement>(null);
  const shadowRef = useRef<SVGPolygonElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);

  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { A, B } = foldSize(view.w, view.h);

  const draw = useCallback(
    (v: number) => {
      const a = A * v;
      const b = B * v;
      const r = reflectOrigin(a, b);
      if (sheetRef.current) {
        sheetRef.current.style.clipPath = `polygon(0px 0px, ${a}px 0px, 0px ${b}px)`;
        sheetRef.current.style.visibility = v > 0.001 ? 'visible' : 'hidden';
      }
      const pts = `${a},0 0,${b} ${r.x},${r.y}`;
      flapRef.current?.setAttribute('points', pts);
      shadowRef.current?.setAttribute('points', pts);
      if (gradRef.current) {
        gradRef.current.setAttribute('x1', String(a / 2));
        gradRef.current.setAttribute('y1', String(b / 2));
        gradRef.current.setAttribute('x2', String(r.x));
        gradRef.current.setAttribute('y2', String(r.y));
      }
    },
    [A, B],
  );

  useMotionValueEvent(p, 'change', draw);
  useEffect(() => draw(p.get()), [draw, p]);

  useEffect(() => {
    const controls = animate(
      p,
      open ? 1 : 0,
      reduceMotion
        ? { duration: 0 }
        : open
          ? { type: 'spring', stiffness: 70, damping: 16, mass: 1 }
          : { type: 'spring', stiffness: 120, damping: 22 },
    );
    return () => controls.stop();
  }, [open, p, reduceMotion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    if (!open) openedAt.current = Date.now();
    setOpen(true);
  };
  // Touch screens fire a synthetic hover right before the click, so a tap
  // would open and immediately close. Ignore the click if hover just opened it.
  const toggle = () => {
    if (open && Date.now() - openedAt.current < 400) return;
    window.clearTimeout(closeTimer.current);
    setOpen((o) => !o);
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  // Fold-line label: midpoint of the fold, nudged into the revealed side.
  const angle = (Math.atan2(B, -A) * 180) / Math.PI + 180;
  const showDrawing = view.w >= 640;

  return (
    <>
      <button
        type="button"
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        onFocus={show}
        onBlur={hideSoon}
        onClick={toggle}
        aria-expanded={open}
        aria-controls="education-sheet"
        className="absolute left-6 top-6 z-40 flex items-start gap-2.5 text-left sm:left-8 sm:top-8"
      >
        <GraduationCap size={18} strokeWidth={1.6} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
        <span className="block font-serif italic leading-snug text-ink">
          <span className="block text-[15px] sm:text-base">{EDU.school},</span>
          <span className="block text-[15px] text-ink/75 sm:text-base">{EDU.classShort}</span>
          <span className="mt-1 hidden font-mono text-[10px] not-italic uppercase tracking-[0.18em] text-muted sm:block">
            Education · hover
          </span>
        </span>
      </button>

      <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden={!open}>
        {/* Blueprint sheet under the fold */}
        <div
          id="education-sheet"
          ref={sheetRef}
          onMouseEnter={show}
          onMouseLeave={hideSoon}
          onClick={() => setOpen(false)}
          className="blueprint absolute inset-0 text-white"
          style={{ clipPath: 'polygon(0 0, 0 0, 0 0)', visibility: 'hidden', pointerEvents: open ? 'auto' : 'none' }}
        >
          {/* Rulers, like a drafting sheet */}
          <div className="absolute left-0 top-[34px] h-px bg-white/40" style={{ width: A }} />
          <div className="absolute left-[34px] top-0 w-px bg-white/40" style={{ height: B }} />
          <span className="absolute left-[46px] top-[18px] font-mono text-[10px] text-white/70">
            a = {Math.round(A)}
          </span>
          <span
            className="absolute left-[18px] top-[52px] origin-top-left font-mono text-[10px] text-white/70"
            style={{ transform: 'rotate(90deg) translate(0, -100%)' }}
          >
            b = {Math.round(B)}
          </span>
          <span
            className="absolute font-mono text-[10px] tracking-wider text-white/60"
            style={{
              left: A * 0.22,
              top: B * 0.68,
              transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-14px)`,
            }}
          >
            x/a + y/b = 1 · fold
          </span>

          {/* Details */}
          <div className="absolute left-[56px] top-[70px] w-[300px] sm:left-[64px] sm:top-[78px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">Fig. 1 — Education</p>
            <h2 className="mt-2 font-serif text-[30px] font-medium leading-tight">{EDU.school}</h2>
            <p className="font-serif text-base italic text-white/85">
              {EDU.place} · {EDU.founded}
            </p>
            <dl className="mt-5 space-y-2.5 font-sans text-[13px] leading-snug">
              {[
                ['Degree', EDU.degree],
                ['Class', EDU.classOf],
                ['GPA', EDU.gpa],
                ['Coursework', EDU.coursework],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <dt className="w-[84px] shrink-0 pt-[2px] font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                    {k}
                  </dt>
                  <dd className="text-white/95">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Line drawing: mortarboard with callouts */}
          {showDrawing && (
            <svg
              className="absolute left-[380px] top-[44px] h-[180px] w-[270px] overflow-visible"
              viewBox="0 0 270 180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinejoin="round"
            >
              <g className="text-white/90">
                <path d="M120 20 L220 55 L120 90 L20 55 Z" />
                <path d="M20 55 v5 L120 95 L220 60 v-5" />
                <path d="M120 90 v5" />
                <path d="M66 74 L68 116 C 90 132, 150 132, 172 116 L174 74" />
                <circle cx="120" cy="55" r="3.2" />
                <path d="M123 56 L196 62 L196 112" />
                <path d="M191 112 h10 l2 22 h-14 z" />
                <path d="M193 116 v16 M196 116 v18 M199 116 v16" strokeWidth="0.7" />
              </g>
              <g className="text-white/55" strokeWidth="0.7" strokeDasharray="2 3">
                <path d="M120 20 V4" />
                <path d="M120 52 L60 8" />
                <path d="M196 135 L196 150" />
                <path d="M120 128 L92 166" />
              </g>
              <g className="font-mono" fill="currentColor" stroke="none">
                <g className="text-white/90" fontSize="9" letterSpacing="1">
                  <text x="124" y="8">BOARD</text>
                  <text x="20" y="4">BUTTON</text>
                  <text x="178" y="161">TASSEL</text>
                  <text x="22" y="170">CAP</text>
                </g>
                <g className="text-white/60" fontSize="8">
                  <text x="124" y="18">cs + math</text>
                  <text x="20" y="14">{EDU.founded}</text>
                  <text x="178" y="171">turns 2027</text>
                  <text x="22" y="179">gpa {EDU.gpa}</text>
                </g>
              </g>
            </svg>
          )}
        </div>

        {/* The folded-back flap */}
        <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="flap-grad" ref={gradRef} gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'rgb(var(--flap-a))' }} />
              <stop offset="100%" style={{ stopColor: 'rgb(var(--flap-b))' }} />
            </linearGradient>
            <filter id="flap-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <polygon ref={shadowRef} points="0,0 0,0 0,0" fill="black" opacity="0.45" filter="url(#flap-shadow)" transform="translate(10 14)" />
          <polygon ref={flapRef} points="0,0 0,0 0,0" fill="url(#flap-grad)" />
        </svg>
      </div>
    </>
  );
};
