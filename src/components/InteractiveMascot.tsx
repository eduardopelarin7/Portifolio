import { motion, useReducedMotion } from 'motion/react';
import type { RefObject } from 'react';
import { useState } from 'react';

import {
  COFFEE_NEAR_DIALOGUE,
  type CompanionDialogue,
} from '../data/companionDialogues';

import type { AvatarState } from '../hooks/useAvatarStateMachine';
import type { Theme } from '../hooks/useTheme';

import {
  CharacterAvatar,
  type ArmState,
} from './CharacterAvatar';

interface InteractiveMascotProps {
  theme: Theme;
  avatarState: AvatarState;
  hasCoffee: boolean;
  isBlushing?: boolean;
  dialogue: CompanionDialogue;
  isCoffeeNear: boolean;
  dragPoint: { x: number; y: number } | null;
  dropZoneRef: RefObject<HTMLDivElement | null>;
}

export function InteractiveMascot({
  theme,
  avatarState,
  hasCoffee,
  isBlushing = false,
  dialogue,
  isCoffeeNear,
  dragPoint,
  dropZoneRef,
}: InteractiveMascotProps) {
  const shouldReduceMotion = useReducedMotion();

  const [isAvatarHovered, setIsAvatarHovered] = useState(false);

  const armState: ArmState =
    avatarState === 'receiving_coffee'
      ? 'receiving'
      : avatarState === 'drinking_coffee'
        ? 'drinking'
        : avatarState === 'savoring_coffee' || hasCoffee
          ? 'holding'
          : isCoffeeNear
            ? 'anticipating'
            : 'rest';

  const displayedDialogue =
    isCoffeeNear && !hasCoffee
      ? COFFEE_NEAR_DIALOGUE
      : dialogue;

  return (
    <aside
      aria-label="Mascote interativo do portfólio"
      data-testid="interactive-mascot"
      className="pointer-events-none fixed inset-y-0 left-0 z-0 flex items-end"
    >
      <CharacterAvatar
        expression={displayedDialogue.expression}
        avatarState={avatarState}
        armState={armState}
        hasCoffee={hasCoffee}
        isBlushing={isBlushing}
        targetPoint={dragPoint}
        isHovered={isAvatarHovered}
        theme={theme}
        ariaLabel="Avatar interativo de Luis Eduardo Pelarin"
        className="
          pointer-events-none
          -ml-[28vw]
          block
          h-[100dvh]
          w-auto
          max-w-none
          select-none
          opacity-35
          transition-opacity
          duration-300
          sm:-ml-[10vw]
          sm:opacity-45
          lg:-ml-[3vw]
          lg:opacity-60
          xl:ml-0
          dark:opacity-55
          sm:dark:opacity-75
          lg:dark:opacity-90
        "
      />

      <div
        ref={dropZoneRef}
        data-testid="avatar-drop-zone"
        onMouseEnter={() => setIsAvatarHovered(true)}
        onMouseLeave={() => setIsAvatarHovered(false)}
        className={`
          pointer-events-auto
          absolute
          top-[18vh]
          bottom-[8vh]
          left-0
          w-[38vw]
          max-w-[440px]
          min-w-[140px]
          rounded-r-3xl
          transition-all
          ${
            isCoffeeNear && !hasCoffee
              ? 'bg-[var(--accent)]/10 ring-2 ring-[var(--accent)]/45'
              : ''
          }
        `}
      >
        {isCoffeeNear && !hasCoffee && (
          <motion.span
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 4 }
            }
            animate={{ opacity: 1, y: 0 }}
            className="
              font-mono-code
              pointer-events-none
              absolute
              top-8
              left-6
              z-20
              rounded-full
              bg-[var(--accent)]
              px-3
              py-1
              text-xs
              font-semibold
              whitespace-nowrap
              text-white
              shadow-md
              sm:top-12
              sm:left-12
            "
          >
            Solte o café aqui ☕
          </motion.span>
        )}
      </div>
    </aside>
  );
}