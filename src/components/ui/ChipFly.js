// IC-7 ChipFly (custom FLIP ghost, Kai's component list). Web Animations API, transform/opacity only.
// Under reduced motion there is no ghost: the target stack simply fades in.
import { getMotion } from './motion.js';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function flyChip(fromEl, toEl, colorClass) {
  if (!fromEl || !toEl || typeof document === 'undefined') return;
  const m = getMotion();
  if (m.reduced || m.card <= 0) return;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  if (!b.width && !b.height) return;
  const ghost = document.createElement('div');
  ghost.className = `chip mini chip-ghost ${colorClass}`;
  ghost.setAttribute('aria-hidden', 'true');
  const size = 28;
  ghost.style.left = `${a.left + a.width / 2 - size / 2}px`;
  ghost.style.top = `${a.top + a.height / 2 - size / 2}px`;
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const lift = getComputedStyle(document.documentElement).getPropertyValue('--lift-chip').trim() || '-6px';
  const anim = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx / 2}px, calc(${dy / 2}px + ${lift} * 4)) scale(1.05)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 0.2 },
    ],
    { duration: m.card, easing: EASE_OUT, fill: 'forwards' },
  );
  anim.onfinish = () => ghost.remove();
  setTimeout(() => ghost.remove(), m.card + 200);
}
