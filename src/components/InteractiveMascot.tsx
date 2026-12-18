import { motion, useReducedMotion } from 'motion/react';
import type { RefObject } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  COFFEE_NEAR_DIALOGUE,
  MOBILE_AVATAR_PHRASES,
  MOBILE_BUBBLE_DURATION_MS,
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
  compactMode?: boolean;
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
  compactMode = false,
}: InteractiveMascotProps) {
  const shouldReduceMotion = useReducedMotion();

  const [isAvatarHovered, setIsAvatarHovered] = useState(false);
  const [mobilePhrase, setMobilePhrase] = useState<string | null>(null);
  const [isBubbleClosing, setIsBubbleClosing] = useState(false);

  const lastMobilePhraseIndexRef = useRef<number>(-1);
  const mobileBubbleTimerRef = useRef<number | null>(null);
  const mobileBubbleExitTimerRef = useRef<number | null>(null);

  const clearMobileBubbleTimers = useCallback(() => {
    if (mobileBubbleTimerRef.current !== null) {
      window.clearTimeout(mobileBubbleTimerRef.current);
      mobileBubbleTimerRef.current = null;
    }
    if (mobileBubbleExitTimerRef.current !== null) {
      window.clearTimeout(mobileBubbleExitTimerRef.current);
      mobileBubbleExitTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!compactMode) {
      clearMobileBubbleTimers();
    }
    return () => {
      clearMobileBubbleTimers();
    };
  }, [compactMode, clearMobileBubbleTimers]);

  const handleMobileAvatarClick = useCallback(() => {
    clearMobileBubbleTimers();

    const total = MOBILE_AVATAR_PHRASES.length;
    let nextIndex = 0;

    if (total > 1) {
      const prevIndex = lastMobilePhraseIndexRef.current;
      const randomOffset = Math.floor(Math.random() * (prevIndex >= 0 ? total - 1 : total));
      nextIndex = prevIndex >= 0 && randomOffset >= prevIndex ? randomOffset + 1 : randomOffset;
    }

    lastMobilePhraseIndexRef.current = nextIndex;
    setIsBubbleClosing(false);
    setMobilePhrase(MOBILE_AVATAR_PHRASES[nextIndex]);

    mobileBubbleTimerRef.current = window.setTimeout(() => {
      mobileBubbleTimerRef.current = null;
      setIsBubbleClosing(true);

      mobileBubbleExitTimerRef.current = window.setTimeout(() => {
        mobileBubbleExitTimerRef.current = null;
        setMobilePhrase(null);
        setIsBubbleClosing(false);
      }, 180);
    }, MOBILE_BUBBLE_DURATION_MS);
  }, [clearMobileBubbleTimers]);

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

  if (compactMode) {
    return (
      <aside
        aria-label="Mascote interativo do portfólio"
        data-testid="interactive-mascot"
        data-compact-mode="true"
        className="mascot-mobile-container"
      >
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mascot-mobile-bubble-region"
        >
          {mobilePhrase !== null && (
            <div
              data-testid="mobile-speech-bubble"
              className={`mascot-mobile-bubble${
                isBubbleClosing ? ' mascot-mobile-bubble--closing' : ''
              }`}
            >
              {mobilePhrase}
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="mobile-avatar-trigger"
          aria-label="Interagir com o avatar de Luis Eduardo Pelarin"
          onClick={handleMobileAvatarClick}
          className="mascot-mobile-trigger"
        >
          <CharacterAvatar
            expression={displayedDialogue.expression}
            avatarState={avatarState}
            armState={armState}
            hasCoffee={hasCoffee}
            isBlushing={isBlushing}
            targetPoint={null}
            isHovered={false}
            compactMode={true}
            theme={theme}
            className="mascot-mobile-avatar"
          />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Mascote interativo do portfólio"
      data-testid="interactive-mascot"
      data-compact-mode="false"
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