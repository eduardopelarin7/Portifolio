import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { PortfolioData } from '../types/portfolio';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { CopyEmailButton } from './CopyEmailButton';

interface HeroSectionProps {
  profile: PortfolioData['profile'];
  onEmailCopied: () => void;
}

export function HeroSection({ profile, onEmailCopied }: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="topo" className="border-b border-[var(--border-hairline)] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
          className="pointer-events-auto max-w-2xl"
        >
          <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.65rem]">
            {profile.name}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {profile.headline}
          </p>

          {/* Ações principais */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#experiencia"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--bg-primary)] transition-all duration-200 hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:brightness-95 no-underline"
            >
              <span>Ver trajetória</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            <CopyEmailButton email={profile.email} onCopied={onEmailCopied} variant="secondary" />
          </div>

          {/* Links diretos discretos */}
          <div className="mt-6 flex max-w-xl flex-wrap items-center gap-5 border-t border-[var(--border-hairline)] pt-5 text-sm text-[var(--text-secondary)]">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 transition-colors hover:text-[var(--accent-text)] no-underline"
            >
              <GithubIcon className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 transition-colors hover:text-[var(--accent-text)] no-underline"
            >
              <LinkedinIcon className="h-4 w-4" aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
