import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SignatureMark } from './SignatureMark';

const SOURCE_URL = 'https://github.com/jpmusenge/new-portfolio-website';

const scrollToTop = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
};

export const Footer: React.FC = () => (
  <footer className="flex items-center gap-3 border-t border-ink/10 pt-8 font-sans text-xs text-muted">
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className="group leading-none"
    >
      <SignatureMark className="text-2xl transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent" />
    </button>
    <span>Joseph Musenge, {new Date().getFullYear()}.</span>
    <a
      href={SOURCE_URL}
      target="_blank"
      rel="noreferrer"
      className="ml-auto inline-flex items-center gap-1 transition-colors duration-200 hover:text-accent"
    >
      Source
      <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
    </a>
  </footer>
);
