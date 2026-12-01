// House rules (rules spec §1, §5). Frozen so nothing changes them at runtime.
export const RULES = Object.freeze({
  decks: 6,
  shoeSize: 312,
  minBet: 5,
  startingBankroll: 1000,
  maxHands: 4,
  reshuffleAt: 78,
  blackjackPayout: 1.5,
  dealerHitsSoft17: false,
});
