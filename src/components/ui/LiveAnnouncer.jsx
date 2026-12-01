// IC-9 LiveAnnouncer: one visually hidden polite live region. Clears, then sets on the next frame,
// so repeated strings are still spoken. announce(text, { debounce }) is the only API.
import { useEffect, useRef } from 'react';

let setter = null;
let debounceTimer = null;

export function announce(text, { debounce = 0 } = {}) {
  clearTimeout(debounceTimer);
  const run = () => setter?.(text);
  if (debounce > 0) debounceTimer = setTimeout(run, debounce);
  else run();
}

export function LiveAnnouncer() {
  const ref = useRef(null);
  useEffect(() => {
    setter = (text) => {
      const el = ref.current;
      if (!el) return;
      el.textContent = '';
      requestAnimationFrame(() => {
        el.textContent = text;
      });
    };
    return () => {
      setter = null;
    };
  }, []);
  return <div ref={ref} className="sr-only" aria-live="polite" aria-atomic="true" />;
}
