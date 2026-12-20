import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage unavailable — fall through to system preference
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    window.localStorage.setItem('theme', theme);
  } catch {
    // ignore — theme just won't persist across visits
  }
}

const DURATION = 750;

// Circle-reveal theme switch (after hugorcd.com). A copy of the page, styled
// in the NEW theme via .theme-light / .theme-dark, is laid over the real one
// and revealed through a circle that grows out of the toggle button until it
// covers the screen. Then the real page switches and the copy is removed, so
// the hand-off is invisible.
function revealTheme(next: Theme, origin: HTMLElement, commit: () => void, done: () => void) {
  const root = document.documentElement;
  const app = document.getElementById('root');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!app || reduce || typeof document.body.animate !== 'function') {
    commit();
    done();
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // Radius that reaches the farthest corner of the screen.
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const sheet = document.createElement('div');
  sheet.className = `theme-${next}`;
  sheet.setAttribute('aria-hidden', 'true');
  sheet.inert = true;
  sheet.style.cssText =
    'position:fixed;inset:0;overflow:hidden;z-index:2147483646;pointer-events:none;' +
    'background:rgb(var(--paper));color:rgb(var(--ink));will-change:clip-path;' +
    `clip-path:circle(0px at ${x}px ${y}px)`;
  const copy = app.cloneNode(true) as HTMLElement;
  copy.removeAttribute('id');
  copy.querySelectorAll('canvas').forEach((c) => c.remove());
  // Show the toggle's new icon in the copy.
  copy.querySelectorAll('[data-theme-icon]').forEach((el) => {
    const swap = el.getAttribute(`data-${next}-class`);
    if (swap) el.setAttribute('class', swap);
  });
  sheet.appendChild(copy);
  document.body.appendChild(sheet);
  sheet.scrollTop = window.scrollY;

  const anim = sheet.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: DURATION, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
  );

  anim.finished.then(() => {
    // Swap the real page underneath with colour transitions paused, then
    // drop the copy once the browser has painted the new theme.
    root.classList.add('theme-switching');
    commit();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        sheet.remove();
        root.classList.remove('theme-switching');
        done();
      }),
    );
  });
}

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const busy = useRef(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (busy.current) return;
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    busy.current = true;
    revealTheme(
      next,
      e.currentTarget,
      () => {
        applyTheme(next);
        flushSync(() => setTheme(next));
      },
      () => (busy.current = false),
    );
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="group relative flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors duration-300 hover:text-ink"
    >
      <Sun
        size={17}
        strokeWidth={1.75}
        data-keep-transition
        data-theme-icon
        data-light-class="absolute transition-all duration-500 ease-out scale-100 opacity-100 rotate-0"
        data-dark-class="absolute transition-all duration-500 ease-out scale-50 opacity-0 -rotate-90"
        className={`absolute transition-all duration-500 ease-out ${
          theme === 'dark' ? 'scale-50 opacity-0 -rotate-90' : 'scale-100 opacity-100 rotate-0'
        }`}
      />
      <Moon
        size={17}
        strokeWidth={1.75}
        data-keep-transition
        data-theme-icon
        data-light-class="absolute transition-all duration-500 ease-out scale-50 opacity-0 rotate-90"
        data-dark-class="absolute transition-all duration-500 ease-out scale-100 opacity-100 rotate-0"
        className={`absolute transition-all duration-500 ease-out ${
          theme === 'dark' ? 'scale-100 opacity-100 rotate-0' : 'scale-50 opacity-0 rotate-90'
        }`}
      />
    </button>
  );
};
