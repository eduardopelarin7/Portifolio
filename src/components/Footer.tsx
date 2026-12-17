import { ArrowUp } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface FooterProps {
  name: string;
  colophon: PortfolioData['colophon'];
}

export function Footer({ name, colophon }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="pt-10 pb-36 sm:pb-24">
      <div className="mx-auto flex max-w-4xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-end sm:px-6">
        <div className="pointer-events-auto max-w-xl space-y-2">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{colophon.note}</p>
          <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
            Stack: {colophon.stack.join(' · ')} · © {year} {name}
          </p>
        </div>

        <a
          href="#topo"
          className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)]/90 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)] sm:self-auto no-underline"
        >
          <span>Voltar ao topo</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
