// Money and card wording (Kai's copy rules: "$1,000", "$37.50", "+$25", "−$25" with U+2212).
const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatMoney(n) {
  const v = Math.round(Math.abs(n) * 100) / 100;
  return Number.isInteger(v) ? whole.format(v) : cents.format(v);
}

export function formatSigned(n) {
  if (n > 0) return `+${formatMoney(n)}`;
  if (n < 0) return `−${formatMoney(n)}`;
  return formatMoney(0);
}

const RANK_NAMES = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
const SUIT_NAMES = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };

export function cardName(card) {
  return `${RANK_NAMES[card.rank] ?? card.rank} of ${SUIT_NAMES[card.suit]}`;
}

export function rankName(card) {
  return RANK_NAMES[card.rank] ?? card.rank;
}
