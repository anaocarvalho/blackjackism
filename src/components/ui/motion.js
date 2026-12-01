// Kai's motion tokens mirrored for JS waits (docs/design/micro-interactions.md §1).
// Must stay in sync with src/styles/motion.css. Applies Fast play (--speed 0.5) and reduced motion.
const BASE = { press: 120, fast: 180, card: 320, flip: 450, result: 600, stagger: 180, dealerPause: 450, toast: 5000 };
const REDUCED = { press: 0, fast: 120, card: 150, flip: 150, result: 150, stagger: 60, dealerPause: 250, toast: 5000 };

export function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function isFastPlay() {
  try {
    return document.documentElement.dataset.fastPlay === 'true';
  } catch {
    return false;
  }
}

/** Current timings in ms. Reduced-motion values replace the scaled ones (as in motion.css). */
export function getMotion() {
  const reduced = prefersReducedMotion();
  const speed = isFastPlay() ? 0.5 : 1;
  const t = reduced ? REDUCED : Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, k === 'toast' ? v : v * speed]));
  return {
    ...t,
    reduced,
    shake: reduced ? 0 : 240,
    // MI-24: shuffle shows for 600 ms minimum (300 ms in Fast play, 400 ms message-only under RM)
    shuffleMin: reduced ? 400 : speed < 1 ? 300 : 600,
  };
}
