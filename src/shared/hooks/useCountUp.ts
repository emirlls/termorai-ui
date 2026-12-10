import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 700;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/**
 * Counts from the value on screen to `target` over a short ease-out, so a number that appears or changes reads
 * as a change. Visitors who prefer reduced motion get the final value at once.
 */
export const useCountUp = (target: number) => {
  const reducedMotion = prefersReducedMotion();
  const [value, setValue] = useState(0);
  const shown = useRef(0);

  useEffect(() => {
    if (reducedMotion) return;
    const from = shown.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      shown.current = Math.round(from + (target - from) * easeOutCubic(progress));
      setValue(shown.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, reducedMotion]);

  return reducedMotion ? target : value;
};
