import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook: counts up from 0 to `target` using setInterval.
 * No external library used.
 */
export function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  const prevTarget = useRef(null);

  useEffect(() => {
    if (target === prevTarget.current) return;
    prevTarget.current = target;

    const start = 0;
    const end = Number(target) || 0;
    if (end === 0) { setValue(0); return; }

    const steps = 60;
    const stepDuration = duration / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      // Ease out cubic
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      current = start + (end - start) * eased;
      setValue(Math.round(current));

      if (step >= steps) {
        clearInterval(timer);
        setValue(end);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [target, duration]);

  return value;
}
