// Card points (rules spec §2.3). Pure: no React, no fetch, no randomness.
const POINTS = {
  A: 11, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, J: 10, Q: 10, K: 10,
};

export const RANKS = Object.freeze(['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']);

/** Points for one card, with an ace counted as 11. Throws TypeError on an unknown rank. */
export function cardPoints(card) {
  const rank = card?.rank;
  if (typeof rank !== 'string' || !Object.hasOwn(POINTS, rank)) {
    throw new TypeError(`Invalid card rank: ${String(rank)}`);
  }
  return POINTS[rank];
}

/** True for 10, J, Q and K. */
export function isTenValue(card) {
  return cardPoints(card) === 10;
}
