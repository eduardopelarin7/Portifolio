import { ArrowUpRight, Mail, MessageCircle, Sparkles } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { CopyEmailButton } from './CopyEmailButton';
import { SectionLayout } from './SectionLayout';

interface ContactSectionProps {
  profile: PortfolioData['profile'];
  emailCopied: boolean;
  onEmailCopied: () => void;
  isActive: boolean;
}

export function ContactSection({
  profile,
  emailCopied,
  onEmailCopied,
  isActive,
}: ContactSectionProps) {
  return (
    <SectionLayout
      id="contato"
      number="04"
      title="Contato"
      subtitle="Vamos conversar sobre vagas, arquitetura ou um novo projeto."
      isActive={isActive}
    >
      <div className="rounded-2xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-card)]/88 p-6 backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent-hover)]/60 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="max-w-lg">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Bora construir algo sólido juntos?
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Estou aberto a oportunidades como Desenvolvedor Full-Stack (Web, React Native e
              Delphi) e parcerias técnicas. Se preferir, copie meu e-mail com um clique abaixo.
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 py-2.5">
            <p className="font-mono-code inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--accent-text)]">
              {emailCopied ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>E-mail pronto!</span>
                </>
              ) : (
                <>
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--status-online)]"
                    aria-hidden="true"
                  />
                  <span>Online para conversar</span>
                </>
              )}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {emailCopied
                ? 'Te espero na caixa de entrada.'
                : 'Resposta rápida por e-mail ou LinkedIn.'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <CopyEmailButton email={profile.email} onCopied={onEmailCopied} variant="primary" />

          <a
            href={`mailto:${profile.email}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)] no-underline"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Abrir cliente de e-mail</span>
          </a>

          <a
            href={profile.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)] no-underline"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--border-hairline)] pt-5 text-sm">
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] no-underline"
          >
            <LinkedinIcon className="h-4 w-4" aria-hidden="true" />
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] no-underline"
          >
            <GithubIcon className="h-4 w-4" aria-hidden="true" />
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <span className="font-mono-code ml-auto text-xs text-[var(--text-muted)]">
            {profile.email}
          </span>
        </div>
      </div>
    </SectionLayout>
  );
}
