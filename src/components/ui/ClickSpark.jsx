// Recreated by hand from React Bits "ClickSpark" (https://reactbits.dev/animations/click-spark). Original licence: MIT + Commons Clause.
// IC-2 (MI-1, MI-13): CSS spans instead of canvas. Presets from Kai's component list; colours are Lumi's tokens.
import { prefersReducedMotion } from './motion.js';

export const SPARK_PRESETS = {
  chip: { count: 6, size: 8, radius: 18, duration: 320, color: 'var(--accent-hi)' },
  blackjack: { count: 12, size: 12, radius: 56, duration: 600, color: 'var(--blackjack)' },
};

/** Fire a burst at viewport coordinates (x, y). Renders nothing under reduced motion. */
export function fireSpark(x, y, preset = SPARK_PRESETS.chip) {
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const host = document.createElement('div');
  host.className = 'spark-host';
  host.setAttribute('aria-hidden', 'true');
  host.style.left = `${x}px`;
  host.style.top = `${y}px`;
  let left = preset.count;
  for (let i = 0; i < preset.count; i += 1) {
    const line = document.createElement('span');
    line.className = 'spark-line';
    line.style.setProperty('--angle', `${(i * 360) / preset.count}deg`);
    line.style.setProperty('--size', `${preset.size}px`);
    line.style.setProperty('--radius', `${preset.radius}px`);
    line.style.setProperty('--spark-dur', `${preset.duration}ms`);
    line.style.setProperty('--spark-color', preset.color);
    line.addEventListener('animationend', () => {
      left -= 1;
      if (left === 0) host.remove();
    });
    host.appendChild(line);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), preset.duration + 200); // fallback cleanup
}

/** Fire from the centre of an element. */
export function fireSparkAt(el, preset) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  fireSpark(r.left + r.width / 2, r.top + r.height / 2, preset);
}
