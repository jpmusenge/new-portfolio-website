import React from 'react';
import type { CompanyLogoKey } from '../types';

// Small inline marks shown before company names. Microsoft keeps its four
// brand colours; HP and Chase use their official one-colour versions in
// currentColor so they follow the light/dark theme. HP and Chase paths come
// from simple-icons (CC0).
// Raster logos (no clean vector available) are rendered as images instead.
const imageMarks: Partial<Record<CompanyLogoKey, string>> = {
  rustcollege: '/rclogo-small.png',
};

const marks: Partial<Record<CompanyLogoKey, React.ReactNode>> = {
  microsoft: (
    <>
      <rect x="1" y="1" width="10.5" height="10.5" fill="#F25022" />
      <rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00" />
      <rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" />
    </>
  ),
  hp: (
    <path
      fill="currentColor"
      d="M12.0069 24h-.3572l2.459-6.7453h3.3796c.5907 0 1.2364-.4533 1.4424-1.0166l2.6652-7.3085c.4396-1.1952-.2473-2.1706-1.525-2.1706h-4.6983l-3.929 10.798-2.2255 6.127C3.929 22.434 0 17.6806 0 12.007 0 6.498 3.7092 1.8546 8.7647.4396L6.4705 6.759 2.6514 17.2547h2.5415L8.4488 8.339h1.9095l-3.2558 8.9158H9.644l3.0223-8.3251c.4396-1.1952-.2473-2.1706-1.525-2.1706h-2.143l2.459-6.7453C11.636 0 11.8145 0 11.9931 0 18.6285 0 24 5.3715 24 12.007c.0137 6.6216-5.3578 11.993-11.9931 11.993zM19.2742 8.325h-1.9096l-2.6789 7.336h1.9096l2.6789-7.336z"
    />
  ),
  jpmorgan: (
    <path
      fill="currentColor"
      d="M0 15.415c0 .468.38.85.848.85h5.937V.575L0 7.72v7.695m15.416 8.582c.467 0 .846-.38.846-.849v-5.937H.573l7.146 6.785h7.697M24 8.587a.844.844 0 0 0-.847-.846h-5.938V23.43l6.782-7.148L24 8.586M8.585.003a.847.847 0 0 0-.847.847v5.94h15.688L16.282.003H8.585Z"
    />
  ),
};

export const CompanyLogo: React.FC<{ name: CompanyLogoKey; className?: string }> = ({
  name,
  className = '',
}) =>
  imageMarks[name] ? (
    <img
      src={imageMarks[name]}
      alt=""
      aria-hidden="true"
      width={16}
      height={16}
      className={`mr-1.5 inline-block h-[0.95em] w-[0.95em] -translate-y-px rounded-full align-middle ${className}`}
    />
  ) : (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`mr-1.5 inline-block h-[0.95em] w-[0.95em] -translate-y-px align-middle text-ink ${className}`}
  >
    {marks[name]}
  </svg>
  );
