// Dealer play (rules spec §1, §3): stands on all 17s (S17), peeks on A or 10-value upcard.
import { handTotal } from './score.js';

export function dealerShouldHit(dealerCards) {
  return handTotal(dealerCards).total < 17;
}

export function dealerPeeks(upcard) {
  return ['A', '10', 'J', 'Q', 'K'].includes(upcard?.rank);
}
