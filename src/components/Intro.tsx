import React from 'react';
import { Cpu } from 'lucide-react';

// One plain sentence about why, in the spirit of hugorcd.com's intro line.
export const Intro: React.FC = () => (
  <p className="font-sans text-base leading-relaxed text-muted">
    <Cpu
      size={16}
      strokeWidth={1.75}
      className="mr-2 inline-block -translate-y-px align-middle text-accent"
      aria-hidden="true"
    />
    Building software people can rely on, and studying the math that explains why it works.
  </p>
);
