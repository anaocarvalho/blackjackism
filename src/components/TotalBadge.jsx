// Total badge (style guide §5). Keyed by text in the parent so it pops in when the card lands (MI-8).
import { useState } from 'react';
import { cn } from './ui/cn.js';

export function TotalBadge({ text, delay }) {
  const [latched] = useState(delay); // keep the delay set at mount
  const bust = text.startsWith('Bust');
  const bj = text === 'Blackjack';
  return (
    <span
      className={cn('total-badge', !bust && !bj && 'glass-inset', bust && 'is-bust', bj && 'is-blackjack')}
      style={{ '--badge-delay': latched }}
      aria-hidden="true"
    >
      {bust && <span aria-hidden="true">{'✕'}</span>}
      {bj && <span aria-hidden="true">{'★'}</span>}
      {text}
    </span>
  );
}

/** CSS delay so the badge appears when the newest card in the hand lands. */
export function badgeDelayFor(cards, isNew) {
  const fresh = cards.filter((c) => isNew(c.id));
  if (fresh.length === 0) return '0ms';
  const seq = Math.max(...fresh.map((c) => c.seq ?? 0));
  return `calc(var(--stagger-deal) * ${seq} + var(--dur-card))`;
}
