// Outcomes and payouts (rules spec §4).
import { handTotal, isBlackjack } from './score.js';
import { RULES } from './constants.js';

/** First match wins, per the §4.1 decision table. */
export function outcome(hand, dealerCards, { fromSplit = false } = {}) {
  const player = handTotal(hand).total;
  const dealer = handTotal(dealerCards).total;
  const playerBJ = isBlackjack(hand, { fromSplit });
  const dealerBJ = isBlackjack(dealerCards);
  if (player > 21) return 'bust';
  if (playerBJ && dealerBJ) return 'push';
  if (playerBJ) return 'blackjack';
  if (dealerBJ) return 'lose';
  if (dealer > 21) return 'win';
  if (player > dealer) return 'win';
  if (player === dealer) return 'push';
  return 'lose';
}

const RETURN_MULTIPLIER = {
  blackjack: 1 + RULES.blackjackPayout,
  win: 2,
  push: 1,
  lose: 0,
  bust: 0,
};

/** Amount returned to the bankroll (stake included). `bet` is the hand's total stake. */
export function payout(result, bet) {
  if (!Object.hasOwn(RETURN_MULTIPLIER, result)) {
    throw new Error(`Unknown outcome: ${String(result)}`);
  }
  return bet * RETURN_MULTIPLIER[result];
}
