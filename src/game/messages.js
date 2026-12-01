// Kai's exact strings (docs/design/micro-interactions.md §3 and §6). Pure helpers.
import { handTotal, isBlackjack } from '../rules/index.js';
import { cardName, formatMoney, formatSigned, rankName } from './format.js';

export function totalText(cards, { fromSplit = false } = {}) {
  if (cards.length === 0) return '';
  if (isBlackjack(cards, { fromSplit })) return 'Blackjack';
  const { total, soft } = handTotal(cards);
  if (total > 21) return `Bust ${total}`;
  return soft ? `Soft ${total}` : String(total);
}

/** "15" or "soft 17" for sentences. */
export function shortTotal(cards) {
  const { total, soft } = handTotal(cards);
  return soft && total <= 21 ? `soft ${total}` : String(total);
}

const RESULT_WORD = { blackjack: 'Blackjack', win: 'Win', push: 'Push', lose: 'Lose', bust: 'Bust' };

/** Per-hand result pill: "Win +$25", "Push", "Bust −$25". */
export function handResultText(hand) {
  const net = hand.returned - hand.bet;
  const word = RESULT_WORD[hand.result] ?? '';
  return hand.result === 'push' ? word : `${word} ${formatSigned(net)}`;
}

/** Banner and status copy for a settled round. */
export function roundSummary(state) {
  const { hands, dealer } = state;
  const net = state.roundReturned - state.roundStake;
  const dealerBJ = isBlackjack(dealer.cards);
  const dealerBust = handTotal(dealer.cards).total > 21;
  if (hands.length > 1) {
    const kind = net > 0 ? 'win' : net < 0 ? 'lose' : 'push';
    return {
      kind,
      headline: `Net ${net === 0 ? '$0' : formatSigned(net)}`,
      amount: `${hands.length} hands`,
      status: `${hands.length} hands · Net ${net === 0 ? '$0' : formatSigned(net)}`,
      net,
    };
  }
  const hand = hands[0];
  const amt = formatSigned(net);
  switch (hand.result) {
    case 'blackjack':
      return { kind: 'blackjack', headline: 'Blackjack!', amount: amt, status: `Blackjack! ${amt}`, net };
    case 'win':
      return {
        kind: 'win',
        headline: 'You win',
        amount: amt,
        status: dealerBust ? `Dealer busts · ${amt}` : `You win ${amt}`,
        net,
      };
    case 'push':
      return { kind: 'push', headline: 'Push', amount: 'Bet returned', status: 'Push, bet returned', net };
    case 'bust':
      return { kind: 'bust', headline: 'Bust', amount: amt, status: `Bust · ${amt}`, net };
    default:
      return {
        kind: 'lose',
        headline: 'Dealer wins',
        amount: amt,
        status: dealerBJ ? `Dealer blackjack · ${amt}` : `Dealer wins · ${amt}`,
        net,
      };
  }
}

/** Screen-reader sentence for a settled round (§3). */
export function resultAnnouncement(state) {
  const bank = `Bankroll ${formatMoney(state.bankroll)}.`;
  const { hands } = state;
  const net = state.roundReturned - state.roundStake;
  if (hands.length > 1) {
    const parts = hands.map((h, i) => {
      const n = h.returned - h.bet;
      const word = { blackjack: 'blackjack', win: 'win', push: 'push', lose: 'lose', bust: 'bust' }[h.result];
      const money = n === 0 ? '' : `, ${n > 0 ? 'plus' : 'minus'} ${formatMoney(n)}`;
      return `Hand ${i + 1}: ${word}${money}.`;
    });
    return `${parts.join(' ')} Net ${net === 0 ? '$0' : `${net > 0 ? 'plus' : 'minus'} ${formatMoney(net)}`}. ${bank}`;
  }
  const r = hands[0]?.result;
  if (r === 'blackjack') return `Blackjack! You win ${formatMoney(net)}. ${bank}`;
  if (r === 'win') return `You win ${formatMoney(net)}. ${bank}`;
  if (r === 'push') return `Push. Bet returned. ${bank}`;
  if (r === 'bust') return `Bust. You lose ${formatMoney(net)}. ${bank}`;
  return `Dealer wins. You lose ${formatMoney(net)}. ${bank}`;
}

export function dealAnnouncement(handCards, upcard) {
  const names = handCards.map(cardName).join(', ');
  return `You: ${names}, ${shortTotal(handCards)}. Dealer shows ${cardName(upcard)}.`;
}

export function handGroupLabel({ cards, index, count, isDealer, holeHidden }) {
  if (isDealer) {
    if (cards.length === 0) return "Dealer's hand";
    if (holeHidden) return `Dealer's hand, showing ${rankName(cards[0])}`;
    return `Dealer's hand, ${shortTotal(cards)}`;
  }
  const total = cards.length ? `, ${shortTotal(cards)}` : '';
  return count > 1 ? `Hand ${index + 1} of ${count}${total}` : `Your hand${total}`;
}
