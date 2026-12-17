import { motion, useReducedMotion } from 'motion/react';
import type { KeyboardEvent } from 'react';
import type { EcosystemId, EcosystemSpec } from '../types/portfolio';

interface EcosystemCardProps {
  ecosystems: EcosystemSpec[];
  activeEcosystem: EcosystemId;
  onSelectEcosystem: (id: EcosystemId) => void;
}

export function EcosystemCard({
  ecosystems,
  activeEcosystem,
  onSelectEcosystem,
}: EcosystemCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const current = ecosystems.find((item) => item.id === activeEcosystem) ?? ecosystems[0];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }
    event.preventDefault();
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % ecosystems.length
        : (index - 1 + ecosystems.length) % ecosystems.length;
    const next = ecosystems[nextIndex];
    onSelectEcosystem(next.id);
    const nextButton = document.getElementById(`ecosystem-tab-${next.id}`);
    nextButton?.focus();
  };

  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)]/88 p-5 shadow-sm backdrop-blur-sm sm:p-6">
      {/* Ficha Tátil "3 Ecossistemas" (inspirada em Elaine Yu) */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Ecossistemas de entrega
        </span>
        <span className="font-mono-code rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium tracking-wider text-[var(--accent-text)]">
          {current.stamp}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Selecione um ecossistema de desenvolvimento"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1"
      >
        {ecosystems.map((item, index) => {
          const isSelected = item.id === activeEcosystem;
          return (
            <button
              key={item.id}
              id={`ecosystem-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`ecosystem-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectEcosystem(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`relative min-h-[44px] rounded-lg px-2 py-2 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="ecosystem-active-pill"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-xs"
                />
              )}
              <span className="relative z-10 flex flex-col">
                <span className="font-mono-code text-[10px] text-[var(--accent-text)]">
                  / {item.code}
                </span>
                <span className="text-xs font-semibold sm:text-sm">{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={current.id}
        id={`ecosystem-panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`ecosystem-tab-${current.id}`}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
        className="mt-4 space-y-3"
      >
        <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {current.title}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{current.summary}</p>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          <strong className="font-semibold text-[var(--text-primary)]">Entregas:</strong>{' '}
          {current.deliverable}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {current.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
