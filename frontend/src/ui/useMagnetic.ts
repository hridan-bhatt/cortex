import React, { useRef, useEffect } from 'react';
import { gsap, DURATION, CORTEX_EASE } from './motion';

/**
 * Reusable magnetic micro-interaction hook.
 * Translates element up to maxDistance (default 2px) toward cursor on hover,
 * springs back over 140ms cortex ease on leave.
 */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(maxDistance: number = 2) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cachedRect: DOMRect | null = null;
    const quickX = gsap.quickTo(el, 'x', { duration: DURATION.MICRO, ease: CORTEX_EASE });
    const quickY = gsap.quickTo(el, 'y', { duration: DURATION.MICRO, ease: CORTEX_EASE });

    const onMouseEnter = () => {
      cachedRect = el.getBoundingClientRect();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = cachedRect || el.getBoundingClientRect();
      cachedRect = rect;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const halfW = rect.width / 2 || 1;
      const halfH = rect.height / 2 || 1;

      const dx = (e.clientX - centerX) / halfW;
      const dy = (e.clientY - centerY) / halfH;

      quickX(Math.max(-maxDistance, Math.min(maxDistance, dx * maxDistance)));
      quickY(Math.max(-maxDistance, Math.min(maxDistance, dy * maxDistance)));
    };

    const onMouseLeave = () => {
      cachedRect = null;
      quickX(0);
      quickY(0);
    };

    el.addEventListener('mouseenter', onMouseEnter);
    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('mouseleave', onMouseLeave);

    return () => {
      el.removeEventListener('mouseenter', onMouseEnter);
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseleave', onMouseLeave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [maxDistance]);

  return ref;
}

/**
 * Helper component for easily applying magnetic interaction to any button or link
 */
export const MagneticItem: React.FC<{
  children: React.ReactElement;
  maxDistance?: number;
}> = ({ children, maxDistance = 2 }) => {
  const ref = useMagnetic<HTMLElement>(maxDistance);
  return React.cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      (ref as any).current = node;
      const childRef = (children as any).ref;
      if (typeof childRef === 'function') childRef(node);
      else if (childRef) childRef.current = node;
    },
  });
};
