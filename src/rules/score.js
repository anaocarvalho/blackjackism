// Hand totals and hand classes (rules spec §2.4, §2.5).
import { cardPoints } from './cards.js';

/** { total, soft } per §2.4: count aces as 11, then drop 10 per ace while over 21. */
export function handTotal(cards) {
  let total = 0;
  let aces11 = 0;
  for (const card of cards) {
    const points = cardPoints(card);
    total += points;
    if (points === 11) aces11 += 1;
  }
  while (total > 21 && aces11 > 0) {
    total -= 10;
    aces11 -= 1;
  }
  return { total, soft: aces11 > 0 };
}

/** A natural: exactly 2 cards totalling 21, not from a split. */
export function isBlackjack(cards, { fromSplit = false } = {}) {
  return cards.length === 2 && handTotal(cards).total === 21 && !fromSplit;
}

export function isBust(cards) {
  return handTotal(cards).total > 21;
}

/** Display label from §2.5: "Blackjack", "Bust", "soft N" or "N". */
export function handLabel(cards, { fromSplit = false } = {}) {
  if (isBlackjack(cards, { fromSplit })) return 'Blackjack';
  const { total, soft } = handTotal(cards);
  if (total > 21) return 'Bust';
  return soft ? `soft ${total}` : String(total);
}
