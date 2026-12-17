import type { PortfolioData } from '../types/portfolio';
import { SectionLayout } from './SectionLayout';

interface AboutSectionProps {
  about: PortfolioData['about'];
  isActive: boolean;
}

export function AboutSection({ about, isActive }: AboutSectionProps) {
  return (
    <SectionLayout
      id="sobre"
      number="01"
      title="Sobre"
      subtitle="Engenharia pragmática conectando Web, Mobile e Desktop corporativo."
      isActive={isActive}
    >
      <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-card)]/88 p-5 text-base leading-relaxed text-[var(--text-secondary)] backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent-hover)]/60">
        {about.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </SectionLayout>
  );
}
