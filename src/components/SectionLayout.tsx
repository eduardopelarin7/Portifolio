import type { ReactNode } from 'react';
import type { SectionId } from '../types/portfolio';

interface SectionLayoutProps {
  id: SectionId;
  number: string;
  title: string;
  subtitle: string;
  isActive: boolean;
  children: ReactNode;
}

export function SectionLayout({
  id,
  number,
  title,
  subtitle,
  isActive,
  children,
}: SectionLayoutProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-20 border-b border-[var(--border-hairline)] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Coluna Sticky com Trilho de Jornada (Brittany Chiang + Elaine Yu) */}
        <div className="pointer-events-auto lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-start gap-3.5">
              <div className="flex flex-col items-center pt-1" aria-hidden="true">
                <span
                  className={`h-2.5 w-2.5 rounded-full border transition-colors duration-200 ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-card)]'
                  }`}
                />
                <span
                  className={`mt-1.5 hidden h-16 w-[1.5px] transition-colors duration-200 lg:block ${
                    isActive ? 'bg-[var(--accent)]/60' : 'bg-[var(--border-hairline)]'
                  }`}
                />
              </div>

              <div>
                <p
                  className={`font-mono-code text-xs uppercase tracking-widest transition-colors ${
                    isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {number} / 04
                </p>
                <h2
                  id={`${id}-heading`}
                  className="font-display mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
                >
                  {title}
                </h2>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
                  {subtitle}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna de Conteúdo Escaneável */}
        <div className="pointer-events-auto lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}
