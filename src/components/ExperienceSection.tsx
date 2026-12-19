import React from 'react';
import { SectionHeading } from './SectionHeading';
import { experience } from '../data/experience';
import { CompanyLogo } from './CompanyLogo';

// Hugo-style rows: company, short role, a dotted leader that fills the gap,
// then dates. The leader is hidden on narrow screens, where the role may wrap
// and the date stays pinned right.
export const ExperienceSection: React.FC = () => (
  <section aria-labelledby="experience-heading">
    <div id="experience-heading">
      <SectionHeading>Experience</SectionHeading>
    </div>
    <ul className="mt-6 space-y-4">
      {experience.map((entry) => (
        <li
          key={`${entry.label}-${entry.date}`}
          className="flex items-baseline gap-3 font-sans text-[15px] leading-relaxed"
        >
          <span className="shrink-0 whitespace-nowrap">
            {entry.logo && <CompanyLogo name={entry.logo} />}
            {entry.url ? (
              <a
                href={entry.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-ink underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-200 hover:decoration-accent"
              >
                {entry.label}
              </a>
            ) : (
              <span className="font-medium text-ink">{entry.label}</span>
            )}
          </span>
          <span className="min-w-0 text-muted">
            {entry.detail}
            {entry.team && (
              <>
                ,{' '}
                <em className="font-serif italic text-ink/80">{entry.team}</em>
              </>
            )}
          </span>
          <span
            aria-hidden="true"
            className="hidden min-w-6 flex-1 -translate-y-1.5 self-end border-b border-dotted border-ink/25 sm:block"
          />
          <span className="ml-auto shrink-0 whitespace-nowrap text-xs tabular-nums text-muted sm:ml-0">
            {entry.date}
          </span>
        </li>
      ))}
    </ul>
  </section>
);
