// Game constants (docs/architecture.md). Timings live in src/components/ui/motion.js (Kai's tokens).
import { RULES } from '../rules/index.js';

export const STARTING_BANKROLL = RULES.startingBankroll;
export const CHIPS = [5, 25, 100, 500];
export const MIN_BET = RULES.minBet;
export const DECK_COUNT = RULES.decks;
export const RESHUFFLE_AT = RULES.reshuffleAt;

// Ace's ruling (legibility pass): every face-up card uses our own drawn face. The API PNGs have
// small corner indices that can't be read once cards overlap. Flip to true to revisit API art;
// the shoe still uses the Deck of Cards API for the cards themselves either way.
export const USE_API_CARD_IMAGES = false;
