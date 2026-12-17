import { ArrowUpRight } from 'lucide-react';
import type { ExperienceItem } from '../types/portfolio';
import { SectionLayout } from './SectionLayout';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  isActive: boolean;
}

export function ExperienceSection({ experiences, isActive }: ExperienceSectionProps) {
  return (
    <SectionLayout
      id="experiencia"
      number="02"
      title="Experiência"
      subtitle="Trajetória orientada a entregas reais, estabilidade e evolução de produto."
      isActive={isActive}
    >
      <ol className="group/list space-y-5">
        {experiences.map((exp) => (
          <li
            key={exp.id}
            className="rounded-xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-card)]/88 p-5 backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent-hover)]/60 sm:p-6 lg:group-hover/list:opacity-60 lg:hover:!opacity-100"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <p className="font-mono-code text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {exp.period}
                </p>
                {exp.location && (
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{exp.location}</p>
                )}
              </div>

              <div className="sm:col-span-8">
                <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  {exp.role}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[var(--accent-text)]">
                  {exp.companyUrl ? (
                    <a
                      href={exp.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <span>{exp.company}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    exp.company
                  )}
                </p>

                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {exp.highlights.map((bullet, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <ul
                  aria-label={`Tecnologias utilizadas em ${exp.role}`}
                  className="mt-4 flex flex-wrap gap-1.5"
                >
                  {exp.tags.map((tag) => (
                    <li
                      key={tag}
                      className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </SectionLayout>
  );
}
