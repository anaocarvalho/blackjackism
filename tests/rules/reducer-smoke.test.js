// Riley's smoke test: a stacked round through the reducer (T17 re-split cap, T22 double after split).
import { describe, expect, it } from 'vitest';
import { createInitialState, gameReducer } from '../../src/game/gameReducer.js';

const c = (s) => ({ rank: s.slice(0, -1), suit: s.slice(-1) });
const run = (actions, start = {}) => {
  let s = gameReducer(createInitialState(start), { type: 'READY' });
  for (const a of actions) s = gameReducer(s, a);
  return s;
};

describe('reducer rounds', () => {
  it('T22: split 8s, stand h1, double h2 after split, dealer busts -> +$30', () => {
    const shoe = '8S 6H 8D 10C 9S 3H 9D KS'.split(' ').map(c);
    const s = run([
      { type: 'ADD_CHIP', amount: 5 }, { type: 'ADD_CHIP', amount: 5 },
      { type: 'DEAL_START' },
      { type: 'CARDS_DEALT', cards: shoe.slice(0, 4) },
      { type: 'SPLIT', cards: [shoe[4], shoe[5]] }, // h1 8S 9S, h2 8D 3H
      { type: 'STAND' },
      { type: 'DOUBLE', card: shoe[6] }, // h2 8D 3H 9D = 20, bet $20
      { type: 'DEALER_DRAW', card: shoe[7] }, // 6H 10C KS = 26
      { type: 'SETTLE' },
    ]);
    expect(s.phase).toBe('settled');
    expect(s.hands.map((h) => [h.result, h.bet])).toEqual([['win', 10], ['win', 20]]);
    expect(s.bankroll).toBe(1030);
    expect(s.lastBet).toBe(10);
  });

  it('T19: dealer blackjack settles at once, -$10', () => {
    const s = run([
      { type: 'ADD_CHIP', amount: 5 }, { type: 'ADD_CHIP', amount: 5 },
      { type: 'DEAL_START' },
      { type: 'CARDS_DEALT', cards: '9S KH 9D AC'.split(' ').map(c) },
    ], { bankroll: 15 });
    expect(s.phase).toBe('settled');
    expect(s.hands[0].result).toBe('lose');
    expect(s.bankroll).toBe(5);
  });

  it('T18: every split hand busts -> settled with no dealer turn', () => {
    const shoe = '8S 10H 8D 6C 5S 4H KD QC'.split(' ').map(c);
    const s = run([
      { type: 'ADD_CHIP', amount: 5 }, { type: 'ADD_CHIP', amount: 5 },
      { type: 'DEAL_START' },
      { type: 'CARDS_DEALT', cards: shoe.slice(0, 4) },
      { type: 'SPLIT', cards: [shoe[4], shoe[5]] },
      { type: 'HIT', card: shoe[6] },
      { type: 'HIT', card: shoe[7] },
    ]);
    expect(s.phase).toBe('settled');
    expect(s.dealer.cards).toHaveLength(2);
    expect(s.bankroll).toBe(980);
  });
});
