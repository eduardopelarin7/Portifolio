import { ArrowRight, ArrowUpRight, FolderGit2, Layers, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ArchivedProject, EcosystemId, FeaturedProject } from '../types/portfolio';
import { ArchiveModal } from './ArchiveModal';
import { SectionLayout } from './SectionLayout';

interface ProjectsSectionProps {
  projects: FeaturedProject[];
  archivedProjects: ArchivedProject[];
  githubUrl: string;
  isActive: boolean;
}

const ECOSYSTEM_BADGE: Record<EcosystemId, string> = {
  web: 'Web Full-Stack',
  mobile: 'React Native',
  desktop: 'Delphi Desktop',
};

export function ProjectsSection({
  projects,
  archivedProjects,
  githubUrl,
  isActive,
}: ProjectsSectionProps) {
  const [archiveOpen, setArchiveOpen] = useState(false);

  return (
    <SectionLayout
      id="projetos"
      number="03"
      title="Projetos"
      subtitle="Estudos de caso, entregas técnicas e aplicações prontas para inspeção."
      isActive={isActive}
    >
      {projects.length === 0 ? (
        /* Estado inicial elegante para quem ainda vai publicar projetos públicos */
        <div className="rounded-2xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-card)]/88 p-6 backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent-hover)]/60 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-text)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vitrine em Curadoria · Próximas Publicações</span>
            </span>
            <span className="font-mono-code text-xs text-[var(--text-muted)]">
              Web · Mobile · Desktop
            </span>
          </div>

          <h3 className="font-display mt-5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Projetos públicos chegando em breve
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Minha atuação recente tem sido concentrada em sistemas corporativos privados em{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              Web, React Native e Delphi
            </strong>
            . Estou preparando os primeiros projetos abertos e estudos de caso documentados para
            publicar aqui com código-fonte, contexto técnico e métricas reais.
          </p>

          {/* Três trilhas preparadas para publicação */}
          <div className="group/list mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 transition-all duration-200 hover:border-[var(--accent-hover)]/60 lg:group-hover/list:opacity-60 lg:hover:!opacity-100">
              <p className="font-mono-code text-[11px] text-[var(--accent-text)]">01 · WEB</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                Aplicação Full-Stack
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Frontend React/TS conectado a API REST e banco relacional.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 transition-all duration-200 hover:border-[var(--accent-hover)]/60 lg:group-hover/list:opacity-60 lg:hover:!opacity-100">
              <p className="font-mono-code text-[11px] text-[var(--accent-text)]">02 · MOBILE</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                App React Native
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Fluxo móvel focado em operação em campo e persistência local.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 transition-all duration-200 hover:border-[var(--accent-hover)]/60 lg:group-hover/list:opacity-60 lg:hover:!opacity-100">
              <p className="font-mono-code text-[11px] text-[var(--accent-text)]">03 · DESKTOP</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                Ferramenta Delphi
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Utilitário corporativo ou integrador desktop com APIs modernas.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
            <p className="font-mono-code text-xs text-[var(--text-muted)]">
              <Layers
                className="mr-1.5 inline h-3.5 w-3.5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              Estrutura modular pronta em{' '}
              <code className="text-[var(--text-primary)]">src/data/portfolio.ts</code>
            </p>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)] no-underline"
            >
              <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              <span>Acompanhar no GitHub</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        /* Grade completa de Projetos em Destaque (ativada automaticamente ao adicionar projetos) */
        <div>
          <ul className="group/list space-y-5">
            {projects.map((project) => (
              <li
                key={project.id}
                className="rounded-2xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-card)]/88 p-5 backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent-hover)]/65 sm:p-6 lg:group-hover/list:opacity-60 lg:hover:!opacity-100"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {ECOSYSTEM_BADGE[project.ecosystem]}
                    </span>
                    <span className="font-mono-code text-xs text-[var(--text-muted)]">
                      {project.year}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent-text)] no-underline"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1 text-[var(--accent-text)] hover:underline no-underline"
                      >
                        <span>Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <h3 className="font-display mt-3 text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {project.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.summary}
                </p>

                {project.metric && (
                  <p className="font-mono-code mt-3 inline-flex items-center rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]">
                    Resultado: {project.metric}
                  </p>
                )}

                <ul
                  aria-label={`Tecnologias do projeto ${project.title}`}
                  className="mt-4 flex flex-wrap gap-1.5"
                >
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          {archivedProjects.length > 0 && (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setArchiveOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)] cursor-pointer"
              >
                <span>Ver arquivo completo de projetos ({archivedProjects.length})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <ArchiveModal
            isOpen={archiveOpen}
            onClose={() => setArchiveOpen(false)}
            projects={archivedProjects}
          />
        </div>
      )}
    </SectionLayout>
  );
}
