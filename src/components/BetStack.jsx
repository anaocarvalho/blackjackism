// Bet stack (style guide §5): 28px mini chips, 4px apart, max 5 shown, total label, optional x2 badge.
import { formatMoney } from '../game/format.js';

const DENOMS = [500, 100, 25, 5];

export function chipsFor(amount, max = 5) {
  const out = [];
  let left = amount;
  for (const d of DENOMS) {
    while (left >= d && out.length < max) {
      out.push(d);
      left -= d;
    }
  }
  return out;
}

export function BetStack({ amount, doubled = false, id }) {
  const chips = chipsFor(doubled ? amount / 2 : amount).reverse();
  return (
    <div className="bet-stack" id={id}>
      {chips.length > 0 && (
        <span className="stack" style={{ '--n': chips.length }} aria-hidden="true">
          {chips.map((d, i) => (
            <span key={`${i}-${d}`} className={`chip mini chip-${d}`} style={{ '--i': i }} />
          ))}
        </span>
      )}
      <span className="bet-total">{formatMoney(amount)}</span>
      {doubled && <span className="x2-badge">{'×'}2</span>}
    </div>
  );
}
