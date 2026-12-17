import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { SectionId } from '../types/portfolio';

interface HeaderProps {
  shortName: string;
  availability: string;
  activeSection: SectionId;
  scrollProgress: number;
}

const NAV_ITEMS: Array<{ id: SectionId; num: string; label: string }> = [
  { id: 'sobre', num: '01', label: 'Sobre' },
  { id: 'experiencia', num: '02', label: 'Experiência' },
  { id: 'projetos', num: '03', label: 'Projetos' },
  { id: 'contato', num: '04', label: 'Contato' },
];

export function Header({ shortName, availability, activeSection, scrollProgress }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="pointer-events-auto sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
      {/* Barra de progresso de leitura em Terracota (Elaine Yu) */}
      <div aria-hidden="true" className="h-[2px] w-full bg-[var(--border-hairline)]/40">
        <div
          className="h-full origin-left bg-[var(--accent)] transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Identidade + Badge de disponibilidade (Olha Lazarieva) */}
        <div className="flex items-center gap-3">
          <a
            href="#topo"
            className="font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)] no-underline"
          >
            {shortName}
          </a>
          <span className="hidden items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1 text-xs text-[var(--text-secondary)] sm:inline-flex">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--status-online)] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--status-online)]" />
            </span>
            <span>{availability}</span>
          </span>
        </div>

        {/* Navegação Desktop + Toggle Tema */}
        <div className="flex items-center gap-2 sm:gap-4">
          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? 'location' : undefined}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors no-underline ${
                        isActive
                          ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)] ring-1 ring-[var(--accent-border)] ring-inset'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="font-mono-code text-[11px] opacity-75">{item.num}</span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navegação mobile"
          className="border-t border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 md:hidden"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1 text-xs text-[var(--text-secondary)] sm:hidden">
            <span className="h-2 w-2 rounded-full bg-[var(--status-online)]" aria-hidden="true" />
            <span>{availability}</span>
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-sm no-underline ${
                      isActive
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-mono-code text-[11px] opacity-75">{item.num}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
