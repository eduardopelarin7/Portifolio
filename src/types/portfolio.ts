export type EcosystemId = 'web' | 'mobile' | 'desktop';

export type SectionId = 'sobre' | 'experiencia' | 'projetos' | 'contato';

export interface EcosystemSpec {
  id: EcosystemId;
  code: string;
  label: string;
  title: string;
  summary: string;
  deliverable: string;
  stamp: string;
  tags: string[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  companyUrl?: string;
  location?: string;
  highlights: string[];
  tags: string[];
}

export interface FeaturedProject {
  id: string;
  title: string;
  ecosystem: EcosystemId;
  year: string;
  summary: string;
  metric: string;
  tags: string[];
  repoUrl?: string;
  demoUrl?: string;
}

export interface ArchivedProject {
  id: string;
  year: string;
  title: string;
  ecosystem: EcosystemId;
  context: string;
  tags: string[];
  linkUrl?: string;
  linkLabel?: string;
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  href: string;
  handle: string;
}

export interface PortfolioData {
  profile: {
    name: string;
    shortName: string;
    role: string;
    headline: string;
    specialties: string[];
    availability: string;
    location: string;
    email: string;
    whatsapp: string;
    linkedin: string;
    github: string;
    /** Caminho relativo em `public/` (ex.: `curriculo-luis-eduardo.pdf`) ou vazio para usar o LinkedIn */
    resumeUrl: string;
  };
  ecosystems: EcosystemSpec[];
  about: {
    paragraphs: string[];
  };
  experiences: ExperienceItem[];
  featuredProjects: FeaturedProject[];
  archivedProjects: ArchivedProject[];
  colophon: {
    note: string;
    stack: string[];
  };
}
