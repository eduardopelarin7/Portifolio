import { motion, useReducedMotion } from 'motion/react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { useRef, useState } from 'react';
import { CoffeeCupSvg } from './CoffeeCupSvg';

interface DraggableCoffeeCupProps {
  visible: boolean;
  dropZoneRef: RefObject<HTMLDivElement | null>;
  isNearAvatar: boolean;
  onDragUpdate: (point: { x: number; y: number } | null, isNear: boolean) => void;
  onDeliverCoffee: () => void;
}

const DROP_PROXIMITY_MARGIN_PX = 75;

function isPointNearDropZone(
  point: { x: number; y: number },
  dropZoneEl: HTMLDivElement | null,
): boolean {
  if (!dropZoneEl) {
    return false;
  }
  const rect = dropZoneEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    return false;
  }
  return (
    point.x >= rect.left - DROP_PROXIMITY_MARGIN_PX &&
    point.x <= rect.right + DROP_PROXIMITY_MARGIN_PX &&
    point.y >= rect.top - DROP_PROXIMITY_MARGIN_PX &&
    point.y <= rect.bottom + DROP_PROXIMITY_MARGIN_PX
  );
}

export function DraggableCoffeeCup({
  visible,
  dropZoneRef,
  isNearAvatar,
  onDragUpdate,
  onDeliverCoffee,
}: DraggableCoffeeCupProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragOriginRef = useRef<{ pointerId: number; startX: number; startY: number } | null>(null);

  if (!visible) {
    return null;
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }

    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Alguns ambientes de teste (jsdom) não implementam setPointerCapture completo
    }

    dragOriginRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    setIsDragging(true);
    setOffset({ x: 0, y: 0 });

    const point = { x: event.clientX, y: event.clientY };
    onDragUpdate(point, isPointNearDropZone(point, dropZoneRef.current));
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - origin.startX;
    const dy = event.clientY - origin.startY;
    setOffset({ x: dx, y: dy });

    const point = { x: event.clientX, y: event.clientY };
    onDragUpdate(point, isPointNearDropZone(point, dropZoneRef.current));
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) {
      return;
    }

    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignora em ambientes sem pointer capture
    }

    const point = { x: event.clientX, y: event.clientY };
    const delivered = !cancelled && isPointNearDropZone(point, dropZoneRef.current);

    dragOriginRef.current = null;
    setIsDragging(false);
    setOffset({ x: 0, y: 0 });
    onDragUpdate(null, false);

    if (delivered) {
      onDeliverCoffee();
    }
  };

  return (
    <div
      data-testid="coffee-station"
      className="pointer-events-none fixed right-4 bottom-[10dvh] z-0 flex flex-col items-center gap-1.5 sm:right-8 sm:bottom-[11dvh] lg:right-12 lg:bottom-[12dvh] xl:right-16 xl:bottom-[13dvh]"
    >
      {/* Dica contextual discreta no background */}
      <span
        className={`font-mono-code pointer-events-none rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)]/80 px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] shadow-xs backdrop-blur-sm ${
          isDragging ? 'inline-block' : 'hidden sm:inline-block'
        }`}
      >
        {isDragging
          ? isNearAvatar
            ? 'Solte no Edu! ☕'
            : '← Arraste até o Edu'
          : 'Café para o Edu'}
      </span>

      {/* Copo solto no background com suporte Mouse + Touch */}
      <motion.div
        role="button"
        tabIndex={0}
        data-testid="draggable-coffee-cup"
        data-dragging={String(isDragging)}
        aria-label="Copo de café interativo — arraste até o personagem à esquerda ou pressione Enter para oferecer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onDeliverCoffee();
          }
        }}
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88 }}
        animate={
          isDragging
            ? {
                opacity: 1,
                x: offset.x,
                y: offset.y,
                scale: isNearAvatar ? 1.12 : 1.06,
                rotate: Math.max(-10, Math.min(10, offset.x * 0.03)),
              }
            : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
        }
        transition={
          isDragging || shouldReduceMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 320, damping: 24 }
        }
        style={{ touchAction: 'none' }}
        className={`pointer-events-auto relative flex items-center justify-center rounded-full p-2 transition-opacity select-none ${
          isDragging
            ? 'cursor-grabbing opacity-100'
            : 'cursor-grab opacity-70 hover:opacity-100 sm:opacity-80'
        }`}
      >
        {/* Brilho ambiente sutil atrás do copo solto */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full transition-opacity ${
            isDragging
              ? 'bg-[radial-gradient(circle,rgba(139,92,246,0.28)_0%,transparent_72%)] opacity-100'
              : 'bg-[radial-gradient(circle,rgba(139,92,246,0.16)_0%,transparent_72%)] opacity-80'
          }`}
        />
        <CoffeeCupSvg
          className="relative h-20 w-20 drop-shadow-[0_12px_28px_rgba(139,92,246,0.22)] sm:h-24 sm:w-24 lg:h-28 lg:w-28 xl:h-36 xl:w-36"
          showSteam={true}
          highlighted={isDragging}
        />
      </motion.div>
    </div>
  );
}
