import { useCallback, useEffect, useRef, useState } from 'react';

import {
  COFFEE_HOLDING_DIALOGUE,
  COFFEE_RECEIVING_DIALOGUE,
  COMPANION_FUN_FACTS,
  COMPANION_TOPICS,
  SECTION_DIALOGUES,
  SPONTANEOUS_TIPS,
  type CompanionDialogue,
  type CompanionTopicId,
} from '../data/companionDialogues';

import type { SectionId } from '../types/portfolio';

export type AvatarState =
  | 'idle'
  | 'observing'
  | 'talking'
  | 'receiving_coffee'
  | 'drinking_coffee'
  | 'savoring_coffee'
  | 'holding_coffee'
  | 'reacting';

const RECEIVE_ANIMATION_MS = 600;
const DRINK_ANIMATION_MS = 1200;
const SAVOR_ANIMATION_MS = 700;
const BLUSH_DURATION_MS = 3000;

const LOOP_DRINK_MS = 1300;
const LOOP_SAVOR_MS = 1400;
const LOOP_HOLD_MS = 2000;

interface AvatarStateMachineOptions {
  autoLoopCoffee?: boolean;
}

const TALK_DURATION_MS = 2200;
const REACT_DURATION_MS = 1500;
const OBSERVE_DURATION_MS = 1200;
const SECTION_DEBOUNCE_MS = 450;
const INTERACTION_COOLDOWN_MS = 5000;
const AUTO_COLLAPSE_BUBBLE_MS = 9500;
const SPONTANEOUS_INTERVAL_MS = 26000;

function isCoffeeSequenceActive(state: AvatarState): boolean {
  return (
    state === 'receiving_coffee' ||
    state === 'drinking_coffee' ||
    state === 'savoring_coffee'
  );
}

export function useAvatarStateMachine(options: AvatarStateMachineOptions = {}) {
  const { autoLoopCoffee = false } = options;

  const [state, setState] = useState<AvatarState>(() =>
    autoLoopCoffee ? 'drinking_coffee' : 'idle',
  );
  const [hasCoffee, setHasCoffee] = useState(() => autoLoopCoffee);
  const [isBlushing, setIsBlushing] = useState(false);

  const [dialogue, setDialogue] = useState<CompanionDialogue>(
    COMPANION_TOPICS.welcome,
  );

  const [activeTopic, setActiveTopic] =
    useState<CompanionTopicId | null>('welcome');

  const [isBubbleOpen, setIsBubbleOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  const stateRef = useRef<AvatarState>(autoLoopCoffee ? 'drinking_coffee' : 'idle');
  const hasCoffeeRef = useRef(autoLoopCoffee);
  const autoLoopRef = useRef(autoLoopCoffee);

  const lastManualTimeRef = useRef(0);
  const lastDialogueIdRef = useRef<string>(
    COMPANION_TOPICS.welcome.id,
  );

  const lastSectionAnnouncedRef = useRef<SectionId | null>(null);

  const funIndexRef = useRef(0);
  const tipIndexRef = useRef(0);

  const transitionTimerRef = useRef<number | null>(null);
  const observeTimerRef = useRef<number | null>(null);
  const sectionDebounceRef = useRef<number | null>(null);
  const bubbleCollapseTimerRef = useRef<number | null>(null);
  const receiveTimerRef = useRef<number | null>(null);
  const blushTimerRef = useRef<number | null>(null);
  const loopTimerRef = useRef<number | null>(null);

  const setAvatarState = useCallback((nextState: AvatarState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const clearTimer = useCallback(
    (ref: { current: number | null }) => {
      if (ref.current !== null) {
        window.clearTimeout(ref.current);
        ref.current = null;
      }
    },
    [],
  );

  const getBaseState = useCallback((): AvatarState => {
    return hasCoffeeRef.current ? 'holding_coffee' : 'idle';
  }, []);

  const scheduleAutoCollapse = useCallback(() => {
    clearTimer(bubbleCollapseTimerRef);

    bubbleCollapseTimerRef.current = window.setTimeout(() => {
      if (!isCoffeeSequenceActive(stateRef.current)) {
        setIsBubbleOpen(false);
      }
    }, AUTO_COLLAPSE_BUBBLE_MS);
  }, [clearTimer]);

  const scheduleReturnToBase = useCallback(
    (delayMs: number) => {
      clearTimer(transitionTimerRef);

      transitionTimerRef.current = window.setTimeout(() => {
        if (!isCoffeeSequenceActive(stateRef.current)) {
          setAvatarState(getBaseState());
        }
      }, delayMs);
    },
    [clearTimer, getBaseState, setAvatarState],
  );

  useEffect(() => {
    autoLoopRef.current = autoLoopCoffee;
    clearTimer(loopTimerRef);

    if (!autoLoopCoffee) {
      hasCoffeeRef.current = false;
      loopTimerRef.current = window.setTimeout(() => {
        setHasCoffee(false);
        setIsBlushing(false);
        setAvatarState('idle');
      }, 0);
      return () => {
        clearTimer(loopTimerRef);
      };
    }

    clearTimer(transitionTimerRef);
    clearTimer(observeTimerRef);
    clearTimer(sectionDebounceRef);
    clearTimer(receiveTimerRef);
    clearTimer(blushTimerRef);

    let cancelled = false;
    hasCoffeeRef.current = true;

    const runCycle = () => {
      if (cancelled) {
        return;
      }

      setHasCoffee(true);
      setIsBlushing(false);
      setAvatarState('drinking_coffee');

      loopTimerRef.current = window.setTimeout(() => {
        if (cancelled) {
          return;
        }
        setAvatarState('savoring_coffee');
        setIsBlushing(true);

        loopTimerRef.current = window.setTimeout(() => {
          if (cancelled) {
            return;
          }
          setAvatarState('holding_coffee');
          setIsBlushing(false);

          loopTimerRef.current = window.setTimeout(runCycle, LOOP_HOLD_MS);
        }, LOOP_SAVOR_MS);
      }, LOOP_DRINK_MS);
    };

    loopTimerRef.current = window.setTimeout(runCycle, 0);

    return () => {
      cancelled = true;
      clearTimer(loopTimerRef);
    };
  }, [autoLoopCoffee, clearTimer, setAvatarState]);

  useEffect(() => {
    scheduleAutoCollapse();

    return () => {
      clearTimer(transitionTimerRef);
      clearTimer(observeTimerRef);
      clearTimer(sectionDebounceRef);
      clearTimer(bubbleCollapseTimerRef);
      clearTimer(receiveTimerRef);
      clearTimer(blushTimerRef);
      clearTimer(loopTimerRef);
    };
  }, [clearTimer, scheduleAutoCollapse]);

  const showDialogue = useCallback(
    (
      nextDialogue: CompanionDialogue,
      nextState: 'talking' | 'reacting',
      durationMs: number,
      topic: CompanionTopicId | null = null,
    ) => {
      if (isCoffeeSequenceActive(stateRef.current)) {
        return;
      }

      lastDialogueIdRef.current = nextDialogue.id;

      setDialogue(nextDialogue);
      setActiveTopic(topic);
      setIsBubbleOpen(true);

      setAvatarState(nextState);

      scheduleReturnToBase(durationMs);
      scheduleAutoCollapse();
    },
    [scheduleAutoCollapse, scheduleReturnToBase, setAvatarState],
  );

  const notifyScroll = useCallback(() => {
    if (
      autoLoopRef.current ||
      isCoffeeSequenceActive(stateRef.current) ||
      stateRef.current === 'talking' ||
      stateRef.current === 'reacting'
    ) {
      return;
    }

    setAvatarState('observing');

    clearTimer(observeTimerRef);

    observeTimerRef.current = window.setTimeout(() => {
      if (stateRef.current === 'observing') {
        setAvatarState(getBaseState());
      }
    }, OBSERVE_DURATION_MS);
  }, [clearTimer, getBaseState, setAvatarState]);

  const notifySectionChange = useCallback(
    (section: SectionId) => {
      clearTimer(sectionDebounceRef);

      sectionDebounceRef.current = window.setTimeout(() => {
        if (autoLoopRef.current || isCoffeeSequenceActive(stateRef.current)) {
          return;
        }

        if (
          Date.now() - lastManualTimeRef.current <
          INTERACTION_COOLDOWN_MS
        ) {
          return;
        }

        if (lastSectionAnnouncedRef.current === section) {
          return;
        }

        const candidate = SECTION_DIALOGUES[section];

        if (candidate.id === lastDialogueIdRef.current) {
          return;
        }

        lastSectionAnnouncedRef.current = section;

        showDialogue(candidate, 'talking', TALK_DURATION_MS, null);
      }, SECTION_DEBOUNCE_MS);
    },
    [clearTimer, showDialogue],
  );

  const triggerReaction = useCallback(
    (reactionDialogue: CompanionDialogue) => {
      if (autoLoopRef.current || isCoffeeSequenceActive(stateRef.current)) {
        return;
      }

      lastManualTimeRef.current = Date.now();

      showDialogue(
        reactionDialogue,
        'reacting',
        REACT_DURATION_MS,
        null,
      );
    },
    [showDialogue],
  );

  const selectTopic = useCallback(
    (topicId: CompanionTopicId) => {
      if (isCoffeeSequenceActive(stateRef.current)) {
        return;
      }

      lastManualTimeRef.current = Date.now();

      let nextDialogue: CompanionDialogue;

      if (topicId === 'fun') {
        nextDialogue =
          COMPANION_FUN_FACTS[
            funIndexRef.current % COMPANION_FUN_FACTS.length
          ];

        funIndexRef.current += 1;
      } else {
        nextDialogue = COMPANION_TOPICS[topicId];
      }

      showDialogue(nextDialogue, 'talking', TALK_DURATION_MS, topicId);
    },
    [showDialogue],
  );

  const deliverCoffee = useCallback(() => {
    if (isCoffeeSequenceActive(stateRef.current)) {
      return;
    }

    lastManualTimeRef.current = Date.now();

    clearTimer(transitionTimerRef);
    clearTimer(observeTimerRef);
    clearTimer(sectionDebounceRef);
    clearTimer(receiveTimerRef);
    clearTimer(blushTimerRef);

    setIsBlushing(false);

    hasCoffeeRef.current = true;
    setHasCoffee(true);
    setAvatarState('receiving_coffee');

    lastDialogueIdRef.current = COFFEE_RECEIVING_DIALOGUE.id;

    setDialogue(COFFEE_RECEIVING_DIALOGUE);
    setActiveTopic(null);
    setIsBubbleOpen(true);

    scheduleAutoCollapse();

    // 1. Recebe o café (600 ms).
    receiveTimerRef.current = window.setTimeout(() => {
      // 2. Leva o copo até a boca (1200 ms).
      setAvatarState('drinking_coffee');

      receiveTimerRef.current = window.setTimeout(() => {
        // 3. Abaixa o copo com rubor (3000 ms).
        setAvatarState('savoring_coffee');
        setIsBlushing(true);

        blushTimerRef.current = window.setTimeout(() => {
          setIsBlushing(false);
        }, BLUSH_DURATION_MS);

        receiveTimerRef.current = window.setTimeout(() => {
          // 4. Termina a sequência, devolve o copo ao lugar original e volta ao repouso.
          hasCoffeeRef.current = false;
          setHasCoffee(false);
          setAvatarState('idle');

          lastDialogueIdRef.current = COFFEE_HOLDING_DIALOGUE.id;

          setDialogue(COFFEE_HOLDING_DIALOGUE);
          setActiveTopic(null);
        }, SAVOR_ANIMATION_MS);
      }, DRINK_ANIMATION_MS);
    }, RECEIVE_ANIMATION_MS);
  }, [clearTimer, scheduleAutoCollapse, setAvatarState]);

  const openBubble = useCallback(() => {
    lastManualTimeRef.current = Date.now();

    setIsBubbleOpen(true);
    scheduleAutoCollapse();
  }, [scheduleAutoCollapse]);

  const closeBubble = useCallback(() => {
    lastManualTimeRef.current = Date.now();

    clearTimer(bubbleCollapseTimerRef);
    setIsBubbleOpen(false);
  }, [clearTimer]);

  const toggleBubble = useCallback(() => {
    if (isBubbleOpen) {
      closeBubble();
    } else {
      openBubble();
    }
  }, [isBubbleOpen, closeBubble, openBubble]);

  // Dicas espontâneas sem interromper a sequência do café.
  useEffect(() => {
    if (autoLoopCoffee) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      if (autoLoopRef.current || isCoffeeSequenceActive(stateRef.current)) {
        return;
      }

      if (
        Date.now() - lastManualTimeRef.current <
        SPONTANEOUS_INTERVAL_MS * 0.75
      ) {
        return;
      }

      const tip =
        SPONTANEOUS_TIPS[
          tipIndexRef.current % SPONTANEOUS_TIPS.length
        ];

      tipIndexRef.current += 1;

      if (tip.id !== lastDialogueIdRef.current) {
        showDialogue(tip, 'talking', TALK_DURATION_MS, null);
      }
    }, SPONTANEOUS_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [autoLoopCoffee, showDialogue]);

  return {
    state,
    hasCoffee,
    isBlushing,
    dialogue,
    activeTopic,
    isBubbleOpen,
    notifyScroll,
    notifySectionChange,
    triggerReaction,
    selectTopic,
    deliverCoffee,
    openBubble,
    closeBubble,
    toggleBubble,
  };
}