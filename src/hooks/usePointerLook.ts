import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

interface PointerLookOptions {
  disabled?: boolean;
  maxX?: number;
  maxY?: number;
  blinkIntervalMs?: number;
  targetPoint?: { x: number; y: number } | null;
}

function computeLookFromCoords(
  el: HTMLElement | SVGSVGElement,
  clientX: number,
  clientY: number,
  maxX: number,
  maxY: number,
) {
  const rect = el.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const dx = clientX - centerX;
  const dy = clientY - centerY;
  const maxDist = 280;
  const normX = Math.max(-1, Math.min(1, dx / maxDist));
  const normY = Math.max(-1, Math.min(1, dy / maxDist));

  return {
    x: Number((normX * maxX).toFixed(2)),
    y: Number((normY * maxY).toFixed(2)),
  };
}

export function usePointerLook(
  containerRef: RefObject<HTMLElement | SVGSVGElement | null>,
  options: PointerLookOptions = {},
) {
  const {
    disabled = false,
    maxX = 3.2,
    maxY = 2.2,
    blinkIntervalMs = 4200,
    targetPoint = null,
  } = options;

  const [lookOffset, setLookOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  // Rastreia um ponto-alvo explícito (ex.: copo de café sendo arrastado)
  useEffect(() => {
    if (disabled || !targetPoint) {
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      const el = containerRef.current;
      if (!el) return;
      setLookOffset(computeLookFromCoords(el, targetPoint.x, targetPoint.y, maxX, maxY));
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [containerRef, disabled, maxX, maxY, targetPoint]);

  // Rastreia o ponteiro do mouse quando não há ponto-alvo explícito
  useEffect(() => {
    if (disabled || targetPoint) {
      return undefined;
    }

    let frameId: number | null = null;
    let latestX = 0;
    let latestY = 0;

    const updateLook = () => {
      frameId = null;
      const el = containerRef.current;
      if (!el) return;
      setLookOffset(computeLookFromCoords(el, latestX, latestY, maxX, maxY));
    };

    const handlePointerMove = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateLook);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [containerRef, disabled, maxX, maxY, targetPoint]);

  useEffect(() => {
    if (disabled) {
      return undefined;
    }

    let blinkTimeout: number | null = null;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(false);
      }, 130);
    }, blinkIntervalMs);

    return () => {
      window.clearInterval(interval);
      if (blinkTimeout !== null) {
        window.clearTimeout(blinkTimeout);
      }
    };
  }, [disabled, blinkIntervalMs]);

  return {
    lookOffset: disabled ? { x: 0, y: 0 } : lookOffset,
    isBlinking: disabled ? false : isBlinking,
  };
}
