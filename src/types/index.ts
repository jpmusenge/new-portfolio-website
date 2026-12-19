export interface TimelineEntry {
  label: string;
  detail: string;
  date: string;
  url?: string;
  /** Team or focus, shown in italics after the title. */
  team?: string;
  logo?: CompanyLogoKey;
}

export type CompanyLogoKey = 'microsoft' | 'hp' | 'jpmorgan' | 'rustcollege';

export type ProjectCategory = 'ml' | 'web' | 'ios';

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  title: string;
  description: string;
  tech: string[];
  category: ProjectCategory;
  repoUrl: string;
  demoUrl?: string;
  image?: ProjectImage;
  status?: 'in-progress';
}
