import { ArrowUpRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArchivedProject, EcosystemId } from '../types/portfolio';

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ArchivedProject[];
}

const FILTER_OPTIONS: Array<{ id: 'all' | EcosystemId; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'React Native' },
  { id: 'desktop', label: 'Delphi' },
];

export function ArchiveModal({ isOpen, onClose, projects }: ArchiveModalProps) {
  const [filter, setFilter] = useState<'all' | EcosystemId>('all');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const filtered =
    filter === 'all' ? projects : projects.filter((project) => project.ecosystem === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--accent-text)]">
              Arquivo Completo
            </p>
            <h3
              id="archive-modal-title"
              className="font-display text-xl font-bold text-[var(--text-primary)]"
            >
              Catálogo de Projetos
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar arquivo completo de projetos"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-hover)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filtros por ecossistema */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-5 py-3 sm:px-6">
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={`font-mono-code min-h-[34px] rounded-md px-3 py-1 text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] font-semibold text-white'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Lista escaneável */}
        <div className="max-h-[58vh] overflow-y-auto px-5 py-4 sm:px-6">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
              Nenhum projeto encontrado para este filtro ainda.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-code text-xs text-[var(--text-muted)]">
                        {item.year}
                      </span>
                      <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.context}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)] no-underline"
                    >
                      <span>{item.linkLabel ?? 'Abrir'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
