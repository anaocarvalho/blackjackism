// Game constants (docs/architecture.md). Timings live in src/components/ui/motion.js (Kai's tokens).
import { RULES } from '../rules/index.js';

export const STARTING_BANKROLL = RULES.startingBankroll;
export const CHIPS = [5, 25, 100, 500];
export const MIN_BET = RULES.minBet;
export const DECK_COUNT = RULES.decks;
export const RESHUFFLE_AT = RULES.reshuffleAt;
