// Recreated by hand from React Bits "CountUp" (https://reactbits.dev/text-animations/count-up). Original licence: MIT + Commons Clause.
// IC-1 (MI-2, MI-17, MI-20): rAF easeOutCubic, restarts from the displayed value; no motion library.
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion.js';

export function CountUp({ value, duration = 180, format = (n) => String(n), className }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);
  const [counting, setCounting] = useState(false);

  useEffect(() => {
    const from = shownRef.current;
    if (from === value) return undefined;
    if (prefersReducedMotion() || duration <= 0) {
      shownRef.current = value;
      setShown(value);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    setCounting(true);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const next = t >= 1 ? value : Math.round((from + (value - from) * eased) * 100) / 100;
      shownRef.current = next;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setCounting(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  // While counting, the number is hidden from screen readers; the live region carries the final value.
  return (
    <span className={className} aria-hidden={counting || undefined} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {format(shown)}
    </span>
  );
}
