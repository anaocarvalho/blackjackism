// Which player actions are allowed (rules spec §5). The game layer passes the per-hand flags.
import { cardPoints } from './cards.js';
import { handTotal } from './score.js';
import { RULES } from './constants.js';

export function canHit(hand, { doubled = false, fromSplitAces = false } = {}) {
  return handTotal(hand).total < 21 && !doubled && !fromSplitAces;
}

export function canSplit(
  hand,
  handsCount,
  { bankroll = Infinity, bet = 0, fromSplitAces = false } = {},
) {
  return (
    hand.length === 2 &&
    cardPoints(hand[0]) === cardPoints(hand[1]) &&
    handsCount < RULES.maxHands &&
    !fromSplitAces &&
    bankroll >= bet
  );
}

export function canDouble(hand, bankroll, bet, { fromSplitAces = false } = {}) {
  return hand.length === 2 && handTotal(hand).total < 21 && !fromSplitAces && bankroll >= bet;
}

export function isValidBet(bet, bankroll) {
  return Number.isInteger(bet) && bet >= RULES.minBet && bet <= bankroll;
}

export function needsReshuffle(remaining) {
  return remaining <= RULES.reshuffleAt;
}
