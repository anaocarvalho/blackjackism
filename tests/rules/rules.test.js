// Quinn's full rules suite: every case in docs/rules-test-cases.md (T01-T33, U1-U12).
// Round cases run through the real reducer with a stacked array shoe dealt from the front,
// driven the way useGame drives it (deal 4, player actions, dealer loop on dealerShouldHit, SETTLE).
import { describe, expect, it } from 'vitest';
import {
  RULES, canDouble, canHit, canSplit, dealerPeeks, dealerShouldHit, handTotal,
  isBlackjack, isBust, isValidBet, needsReshuffle, outcome, payout,
} from '../../src/rules/index.js';
import { createInitialState, gameReducer } from '../../src/game/gameReducer.js';
import { createShoe } from '../../src/api/shoe.js';
import { createLocalShoe } from '../../src/api/localShoe.js';

// ---------- card helpers ----------
const c = (rank, suit) => ({ rank, suit });
/** Dex's notation: last char is the suit, the rest is the rank ("10H", "AS"). */
const p = (code) => c(code.slice(0, -1), code.slice(-1));
const h = (str) => (str ? str.split(' ').map(p) : []);
const codes = (cards) => cards.map((x) => `${x.rank}${x.suit}`).join(' ');
const aces = (n) => Array.from({ length: n }, () => c('A', 'S'));

// ---------- round driver ----------
/**
 * Plays one round through gameReducer with a stacked shoe.
 * actions: 'hit' | 'stand' | 'double' | 'split' | (state) => void (assertion hook).
 * A player action that the reducer refuses throws, and never consumes a card.
 */
function play({ shoe, sentinel, actions = [], bankroll = 1000, bet = 10 }) {
  const deck = [...h(shoe), p(sentinel)];
  let s = gameReducer(createInitialState({ bankroll }), { type: 'READY', bankroll });
  let left = bet;
  for (const chip of [500, 100, 25, 5]) {
    while (left >= chip) {
      s = gameReducer(s, { type: 'ADD_CHIP', amount: chip });
      left -= chip;
    }
  }
  expect(s.bet).toBe(bet);
  s = gameReducer(s, { type: 'DEAL_START' });
  expect(s.phase).toBe('dealing');
  s = gameReducer(s, { type: 'CARDS_DEALT', cards: deck.splice(0, 4) });
  const afterDeal = s;

  const send = (action, n) => {
    if (s.phase !== 'playerTurn') throw new Error(`${action.type} not offered: phase ${s.phase}`);
    const peek = deck.slice(0, n);
    const payload = n === 0 ? {} : n === 1 ? { card: peek[0] } : { cards: peek };
    const next = gameReducer(s, { ...action, ...payload });
    if (next === s) throw new Error(`${action.type} refused on ${codes(s.hands[s.activeHand].cards)}`);
    deck.splice(0, n);
    s = next;
  };

  for (const a of actions) {
    if (typeof a === 'function') a(s);
    else if (a === 'hit') send({ type: 'HIT' }, 1);
    else if (a === 'stand') send({ type: 'STAND' }, 0);
    else if (a === 'double') send({ type: 'DOUBLE' }, 1);
    else if (a === 'split') send({ type: 'SPLIT' }, 2);
    else throw new Error(`unknown action ${a}`);
  }

  let dealerDraws = 0;
  if (s.phase === 'dealerTurn') {
    while (dealerShouldHit(s.dealer.cards)) {
      s = gameReducer(s, { type: 'DEALER_DRAW', card: deck.shift() });
      dealerDraws += 1;
    }
    s = gameReducer(s, { type: 'SETTLE' });
  }
  return {
    s,
    afterDeal,
    deck,
    dealerDraws,
    net: s.bankroll - bankroll,
    results: s.hands.map((x) => x.result),
    hands: s.hands.map((x) => codes(x.cards)),
  };
}

/** Common end-of-round checks. */
function expectRound(r, { sentinel, results, net, dealer, dealerDraws, hands }) {
  expect(r.s.phase).toBe('settled');
  expect(r.deck.length, 'sentinel must still be in the shoe').toBe(1);
  expect(codes([r.deck[0]])).toBe(sentinel);
  expect(r.results).toEqual(results);
  expect(r.net).toBe(net);
  if (dealer) expect(codes(r.s.dealer.cards)).toBe(dealer);
  if (dealerDraws !== undefined) expect(r.dealerDraws).toBe(dealerDraws);
  if (hands) expect(r.hands).toEqual(hands);
  expect(r.s.dealer.holeHidden).toBe(false);
}

// ===================================================================================
describe('Round cases T01-T33 (reducer + stacked shoe)', () => {
  it('T01 player blackjack, no peek, pays 3:2, dealer does not draw', () => {
    const r = play({ shoe: 'AS 9H KD 7C', sentinel: '5S' });
    expect(r.afterDeal.phase).toBe('settled'); // natural ends the round, no actions
    expect(dealerPeeks(p('9H'))).toBe(false);
    expect(handTotal(h('AS KD'))).toEqual({ total: 21, soft: true });
    expect(isBlackjack(h('AS KD'))).toBe(true);
    expectRound(r, { sentinel: '5S', results: ['blackjack'], net: 15, dealer: '9H 7C', dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(25);
  });

  it('T02 both blackjack push', () => {
    const r = play({ shoe: 'AS AH KD QC', sentinel: '5S' });
    expect(r.afterDeal.phase).toBe('settled');
    expectRound(r, { sentinel: '5S', results: ['push'], net: 0, dealer: 'AH QC', dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(10);
  });

  it('T03 dealer blackjack (A up) beats 19, no actions offered', () => {
    const r = play({ shoe: '10S AH 9D KC', sentinel: '5S' });
    expect(r.afterDeal.phase).toBe('settled');
    expect(() => play({ shoe: '10S AH 9D KC', sentinel: '5S', actions: ['hit'] })).toThrow(/not offered/);
    expectRound(r, { sentinel: '5S', results: ['lose'], net: -10, dealer: 'AH KC', dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(0);
  });

  it('T04 soft 17 vs hard 17 push', () => {
    const r = play({ shoe: 'AS 10H 6D 7C', sentinel: '5S', actions: ['stand'] });
    expect(handTotal(h('AS 6D'))).toEqual({ total: 17, soft: true });
    expectRound(r, { sentinel: '5S', results: ['push'], net: 0, dealer: '10H 7C', dealerDraws: 0 });
  });

  it('T05 A,6 + 10 becomes hard 17', () => {
    const r = play({ shoe: 'AS 10H 6D 7C 10S', sentinel: '5S', actions: ['hit', 'stand'] });
    expect(handTotal(h('AS 6D 10S'))).toEqual({ total: 17, soft: false });
    expectRound(r, { sentinel: '5S', results: ['push'], net: 0, hands: ['AS 6D 10S'], dealer: '10H 7C', dealerDraws: 0 });
  });

  it('T06 A,A,9 soft 21 on 3 cards is not blackjack, pays 1:1, auto-stands', () => {
    const r = play({ shoe: 'AS 10H AD 8C 9S', sentinel: '5S', actions: ['hit'] });
    expect(handTotal(h('AS AD'))).toEqual({ total: 12, soft: true });
    expect(handTotal(h('AS AD 9S'))).toEqual({ total: 21, soft: true });
    expect(isBlackjack(h('AS AD 9S'))).toBe(false);
    expectRound(r, { sentinel: '5S', results: ['win'], net: 10, dealer: '10H 8C', dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(20);
  });

  it('T07 bust loses, dealer does not draw', () => {
    const r = play({ shoe: '10S 10H 6D 7C 8S', sentinel: '5S', actions: ['hit'] });
    expect(handTotal(h('10S 6D 8S'))).toEqual({ total: 24, soft: false });
    expectRound(r, { sentinel: '5S', results: ['bust'], net: -10, dealer: '10H 7C', dealerDraws: 0 });
  });

  it('T08 dealer busts', () => {
    const r = play({ shoe: '10S 6H 2D 10C KS', sentinel: '5S', actions: ['stand'] });
    expectRound(r, { sentinel: '5S', results: ['win'], net: 10, dealer: '6H 10C KS', dealerDraws: 1 });
  });

  it('T09 double 11, draw 10 -> 21 wins double', () => {
    const r = play({ shoe: '5S 10H 6D 8C 10S', sentinel: '5H', actions: ['double'] });
    expectRound(r, { sentinel: '5H', results: ['win'], net: 20, hands: ['5S 6D 10S'], dealerDraws: 0 });
    expect(r.s.hands[0].bet).toBe(20);
    expect(r.s.hands[0].returned).toBe(40);
  });

  it('T10 double 11, draw 3 -> 14 loses double, no more hits', () => {
    const r = play({ shoe: '5S 10H 6D 8C 3S', sentinel: '5H', actions: ['double'] });
    expect(canHit(h('5S 6D 3S'), { doubled: true })).toBe(false);
    expectRound(r, { sentinel: '5H', results: ['lose'], net: -20, hands: ['5S 6D 3S'], dealerDraws: 0 });
    expect(r.s.hands[0].bet).toBe(20);
  });

  it('T11 split 8s, both 18 vs 17', () => {
    const r = play({
      shoe: '8S 10H 8D 7C 3S KH 7D', sentinel: '5S',
      actions: ['split', (s) => expect(s.hands.map((x) => codes(x.cards))).toEqual(['8S 3S', '8D KH']), 'hit', 'stand', 'stand'],
    });
    expectRound(r, { sentinel: '5S', results: ['win', 'win'], net: 20, hands: ['8S 3S 7D', '8D KH'], dealerDraws: 0 });
    expect(r.s.roundStake).toBe(20);
    expect(r.s.roundReturned).toBe(40);
  });

  it('T12 split aces: A,K = 21 is not blackjack (1:1), both hands auto-stand', () => {
    const r = play({ shoe: 'AS 10H AD 7C KS 9H', sentinel: '5S', actions: ['split'] });
    expect(isBlackjack(h('AS KS'), { fromSplit: true })).toBe(false);
    expectRound(r, { sentinel: '5S', results: ['win', 'win'], net: 20, hands: ['AS KS', 'AD 9H'], dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(20);
  });

  it('T13 K,10 is a splittable pair', () => {
    expect(canSplit(h('KS 10D'), 1)).toBe(true);
    const r = play({
      shoe: 'KS 6H 10D 5C 9S', sentinel: '5H',
      actions: [(s) => expect(canSplit(s.hands[0].cards, s.hands.length)).toBe(true), 'stand'],
    });
    expectRound(r, { sentinel: '5H', results: ['push'], net: 0, dealer: '6H 5C 9S', dealerDraws: 1 });
  });

  it('T14 dealer stands on soft 17', () => {
    expect(dealerShouldHit(h('AH 6C'))).toBe(false);
    const r = play({ shoe: '10S AH 9D 6C', sentinel: '5S', actions: ['stand'] });
    expectRound(r, { sentinel: '5S', results: ['win'], net: 10, dealer: 'AH 6C', dealerDraws: 0 });
  });

  it('T15 dealer hits hard 16', () => {
    const r = play({ shoe: '10S 10H 8D 6C 5S', sentinel: '5H', actions: ['stand'] });
    expectRound(r, { sentinel: '5H', results: ['lose'], net: -10, dealer: '10H 6C 5S', dealerDraws: 1 });
  });

  it('T16 dealer A,5 + 10 = hard 16, hits again', () => {
    const r = play({ shoe: '10S AH 9D 5C 10H 2S', sentinel: '5H', actions: ['stand'] });
    expect(handTotal(h('AH 5C 10H'))).toEqual({ total: 16, soft: false });
    expectRound(r, { sentinel: '5H', results: ['win'], net: 10, dealer: 'AH 5C 10H 2S', dealerDraws: 2 });
  });

  it('T17 re-split to 4 hands; 4th split refused', () => {
    const r = play({
      shoe: '8S 10H 8D 6C 8H 2S 8C 3D 8S 4H 7C', sentinel: '5S',
      actions: [
        'split',
        (s) => expect(s.hands.map((x) => codes(x.cards))).toEqual(['8S 8H', '8D 2S']),
        'split',
        (s) => expect(s.hands.map((x) => codes(x.cards))).toEqual(['8S 8C', '8H 3D', '8D 2S']),
        'split',
        (s) => {
          expect(s.hands.map((x) => codes(x.cards))).toEqual(['8S 8S', '8C 4H', '8H 3D', '8D 2S']);
          expect(s.bankroll).toBe(960);
          expect(canSplit(s.hands[0].cards, 4)).toBe(false);
          expect(gameReducer(s, { type: 'SPLIT', cards: h('5D 5C') })).toBe(s);
        },
        'stand', 'stand', 'stand', 'stand',
      ],
    });
    expectRound(r, {
      sentinel: '5S', results: ['win', 'win', 'win', 'win'], net: 40,
      hands: ['8S 8S', '8C 4H', '8H 3D', '8D 2S'], dealer: '10H 6C 7C', dealerDraws: 1,
    });
    expect(r.s.roundStake).toBe(40);
    expect(r.s.roundReturned).toBe(80);
  });

  it('T18 all split hands bust: dealer reveals, does not draw', () => {
    const r = play({ shoe: '8S 10H 8D 6C 5S 4H KD QC', sentinel: '5H', actions: ['split', 'hit', 'hit'] });
    expectRound(r, { sentinel: '5H', results: ['bust', 'bust'], net: -20, dealer: '10H 6C', dealerDraws: 0 });
  });

  it('T19 dealer blackjack via K up, A hole; no split offered', () => {
    const r = play({ shoe: '9S KH 9D AC', sentinel: '5S' });
    expect(r.afterDeal.phase).toBe('settled');
    expect(() => play({ shoe: '9S KH 9D AC', sentinel: '5S', actions: ['split'] })).toThrow(/not offered/);
    expectRound(r, { sentinel: '5S', results: ['lose'], net: -10, dealer: 'KH AC', dealerDraws: 0 });
  });

  it('T20 player blackjack vs ace upcard, no dealer blackjack: peek, then 3:2', () => {
    const r = play({ shoe: 'AS AH QD 5C', sentinel: '5S' });
    expect(dealerPeeks(p('AH'))).toBe(true);
    expect(r.afterDeal.phase).toBe('settled');
    expectRound(r, { sentinel: '5S', results: ['blackjack'], net: 15, dealer: 'AH 5C', dealerDraws: 0 });
  });

  it('T21 $5 blackjack pays $7.50 (cents kept)', () => {
    const r = play({ shoe: 'AS 9H KD 7C', sentinel: '5S', bet: 5 });
    expectRound(r, { sentinel: '5S', results: ['blackjack'], net: 7.5, dealerDraws: 0 });
    expect(r.s.hands[0].returned).toBe(12.5);
    expect(r.s.bankroll).toBe(1007.5);
  });

  it('T22 split 8s, double after split, dealer busts', () => {
    const r = play({
      shoe: '8S 6H 8D 10C 9S 3H 9D KS', sentinel: '5S',
      actions: [
        'split', 'stand',
        (s) => {
          expect(codes(s.hands[1].cards)).toBe('8D 3H');
          expect(s.bankroll).toBe(980);
          expect(canDouble(s.hands[1].cards, 980, 10)).toBe(true);
        },
        'double',
      ],
    });
    expectRound(r, { sentinel: '5S', results: ['win', 'win'], net: 30, hands: ['8S 9S', '8D 3H 9D'], dealer: '6H 10C KS', dealerDraws: 1 });
    expect(r.s.hands.map((x) => [x.bet, x.returned])).toEqual([[10, 20], [20, 40]]);
    expect(r.s.roundStake).toBe(30);
  });

  it('T23 double on 12 busts, dealer does not draw', () => {
    const r = play({ shoe: '7S 9H 5D 8C KS', sentinel: '5S', actions: ['double'] });
    expectRound(r, { sentinel: '5S', results: ['bust'], net: -20, hands: ['7S 5D KS'], dealer: '9H 8C', dealerDraws: 0 });
  });

  it('T24 split aces, one gets an ace: no re-split, stands on soft 12', () => {
    const r = play({
      shoe: 'AS 7H AD 10C AH 8S', sentinel: '5S',
      actions: [
        'split',
        (s) => {
          // split aces stand at once: the round goes straight to the dealer
          expect(s.phase).toBe('dealerTurn');
          expect(s.hands.every((x) => x.splitAces && x.done)).toBe(true);
        },
      ],
    });
    const h1 = h('AS AH');
    expect(handTotal(h1)).toEqual({ total: 12, soft: true });
    expect(canSplit(h1, 2, { fromSplitAces: true })).toBe(false);
    expect(canHit(h1, { fromSplitAces: true })).toBe(false);
    expect(canDouble(h1, 980, 10, { fromSplitAces: true })).toBe(false);
    expectRound(r, { sentinel: '5S', results: ['lose', 'win'], net: 0, hands: ['AS AH', 'AD 8S'], dealer: '7H 10C', dealerDraws: 0 });
  });

  it('T25 split 10s, K,A = 21 pushes a dealer 3-card 21', () => {
    const r = play({
      shoe: 'KS 9H QD 7C AS 10H 5D', sentinel: '5S',
      actions: [
        'split',
        (s) => {
          expect(s.activeHand).toBe(1); // h1 auto-stood at 21
          expect(canSplit(s.hands[1].cards, s.hands.length)).toBe(true);
        },
        'stand',
      ],
    });
    expectRound(r, { sentinel: '5S', results: ['push', 'lose'], net: -10, hands: ['KS AS', 'QD 10H'], dealer: '9H 7C 5D', dealerDraws: 1 });
  });

  it('T26 five-card 21 is not blackjack', () => {
    const r = play({ shoe: '2S 10H 3D QC 4S 5H 7D', sentinel: '5S', actions: ['hit', 'hit', 'hit'] });
    expect(isBlackjack(h('2S 3D 4S 5H 7D'))).toBe(false);
    expectRound(r, { sentinel: '5S', results: ['win'], net: 10, hands: ['2S 3D 4S 5H 7D'], dealerDraws: 0 });
  });

  it('T27 10,6,A,A,A = hard 19', () => {
    const r = play({ shoe: '10S 9H 6D 8C AS AH AD', sentinel: '5S', actions: ['hit', 'hit', 'hit', 'stand'] });
    expect(handTotal(h('10S 6D AS AH AD'))).toEqual({ total: 19, soft: false });
    expectRound(r, { sentinel: '5S', results: ['win'], net: 10, dealerDraws: 0 });
  });

  it('T28 dealer 2,4,A = soft 17 stands', () => {
    const r = play({ shoe: '10S 2H 8D 4C AS', sentinel: '4H', actions: ['stand'] });
    expectRound(r, { sentinel: '4H', results: ['win'], net: 10, dealer: '2H 4C AS', dealerDraws: 1 });
  });

  it('T29 dealer A,A is not blackjack; A,A,5 = soft 17 stands', () => {
    const r = play({ shoe: '10S AH 9D AC 5S', sentinel: '4H', actions: ['stand'] });
    expect(isBlackjack(h('AH AC'))).toBe(false);
    expect(r.afterDeal.phase).toBe('playerTurn');
    expectRound(r, { sentinel: '4H', results: ['win'], net: 10, dealer: 'AH AC 5S', dealerDraws: 1 });
  });

  it('T30 busted split hand loses although the dealer busts', () => {
    const r = play({ shoe: '8S 6H 8D 10C 6S 9H 10D 8C', sentinel: '5S', actions: ['split', 'hit', 'stand'] });
    expectRound(r, { sentinel: '5S', results: ['bust', 'win'], net: 0, hands: ['8S 6S 10D', '8D 9H'], dealer: '6H 10C 8C', dealerDraws: 1 });
  });

  it('T31 player blackjack vs 10 upcard, dealer no blackjack', () => {
    const r = play({ shoe: 'AS 10H KD 9C', sentinel: '5S' });
    expect(r.afterDeal.phase).toBe('settled');
    expectRound(r, { sentinel: '5S', results: ['blackjack'], net: 15, dealer: '10H 9C', dealerDraws: 0 });
  });

  it('T32 cannot double without the funds (bankroll $15)', () => {
    expect(canDouble(h('5S 6D'), 5, 10)).toBe(false);
    const r = play({
      shoe: '5S 10H 6D 8C 10S', sentinel: '5H', bankroll: 15,
      actions: [
        (s) => {
          expect(s.bankroll).toBe(5);
          expect(gameReducer(s, { type: 'DOUBLE', card: p('10S') })).toBe(s);
        },
        'hit',
      ],
    });
    expectRound(r, { sentinel: '5H', results: ['win'], net: 10, hands: ['5S 6D 10S'], dealerDraws: 0 });
    expect(r.s.hands[0].bet).toBe(10);
    expect(r.s.bankroll).toBe(25);
  });

  it('T33 cannot split without the funds (bankroll $15)', () => {
    expect(canSplit(h('8S 8D'), 1, { bankroll: 5, bet: 10 })).toBe(false);
    const r = play({
      shoe: '8S 10H 8D 7C', sentinel: '5S', bankroll: 15,
      actions: [(s) => expect(gameReducer(s, { type: 'SPLIT', cards: h('2C 3C') })).toBe(s), 'stand'],
    });
    expectRound(r, { sentinel: '5S', results: ['lose'], net: -10, dealerDraws: 0 });
    expect(r.s.bankroll).toBe(5);
  });
});

// ===================================================================================
describe('U1 handTotal', () => {
  it.each([
    ['', 0, false], ['AS', 11, true], ['AS 6H', 17, true], ['AS 6H 10D', 17, false],
    ['AS AH', 12, true], ['AS AH 9D', 21, true], ['AS AH KD', 12, false], ['AS KD', 21, true],
    ['KS QH AD', 21, false], ['AS 9H AD', 21, true], ['AS 5H 9D', 15, false], ['AS AH AD AC', 14, true],
    ['10S 6H AD AC AH', 19, false], ['5S 6H', 11, false], ['JS QH', 20, false], ['KS QH 2D', 22, false],
  ])('U1 "%s" -> %i soft=%s', (cards, total, soft) => {
    expect(handTotal(h(cards))).toEqual({ total, soft });
  });
  it('U1 11 aces -> 21 soft', () => expect(handTotal(aces(11))).toEqual({ total: 21, soft: true }));
  it('U1 12 aces -> 12 hard', () => expect(handTotal(aces(12))).toEqual({ total: 12, soft: false }));
  it('U1 rank "1" throws TypeError', () => expect(() => handTotal([c('1', 'S')])).toThrow(TypeError));
  it('U1 rank "T" throws TypeError', () => expect(() => handTotal([c('T', 'S')])).toThrow(TypeError));
  it('U1 does not mutate its input', () => {
    const cards = h('AS AH KD');
    const copy = structuredClone(cards);
    handTotal(cards);
    expect(cards).toEqual(copy);
  });
});

describe('U2 isBlackjack / isBust', () => {
  it.each([
    ['AS KD', {}, true], ['KD AS', {}, true], ['10H AS', {}, true], ['AS KD', { fromSplit: true }, false],
    ['AS AH 9D', {}, false], ['AS 5H 5D', {}, false], ['QS KD', {}, false], ['AS AH', {}, false],
  ])('U2 isBlackjack(%s, %o) -> %s', (cards, opts, want) => {
    expect(isBlackjack(h(cards), opts)).toBe(want);
  });
  it.each([['KS QH 2D', true], ['KS QH AD', false], ['AS AH KD', false]])('U2 isBust(%s) -> %s', (cards, want) => {
    expect(isBust(h(cards))).toBe(want);
  });
});

describe('U3 dealerShouldHit (S17)', () => {
  it.each([
    ['10S 6H', true], ['9S 7H', true], ['AS 5H', true], ['AS 5H 10D', true], ['AS AH', true],
    ['AS 6H', false], ['10S 7H', false], ['2S 4H AD', false], ['AS AH 5D', false], ['5S AH AD', false],
    ['10S 6H AD', false], ['6S 5H 6D', false],
  ])('U3 %s -> %s', (cards, want) => expect(dealerShouldHit(h(cards))).toBe(want));
  it('U3 6 aces (16s) -> true', () => expect(dealerShouldHit(aces(6))).toBe(true));
  it('U3 7 aces (17s) -> false', () => expect(dealerShouldHit(aces(7))).toBe(false));
});

describe('U4 dealerPeeks', () => {
  it.each(['AS', '10H', 'JD', 'QC', 'KS'])('U4 %s -> true', (x) => expect(dealerPeeks(p(x))).toBe(true));
  it.each(['9S', '2H', '7D'])('U4 %s -> false', (x) => expect(dealerPeeks(p(x))).toBe(false));
});

describe('U5 canHit', () => {
  it('U5 [10S 6H] -> true', () => expect(canHit(h('10S 6H'))).toBe(true));
  it('U5 [AS AH 9D] (21) -> false', () => expect(canHit(h('AS AH 9D'))).toBe(false));
  it('U5 [10S 6H 8D] (bust) -> false', () => expect(canHit(h('10S 6H 8D'))).toBe(false));
  it('U5 doubled -> false', () => expect(canHit(h('5S 6H 3D'), { doubled: true })).toBe(false));
  it('U5 split aces -> false', () => expect(canHit(h('AS 5H'), { fromSplitAces: true })).toBe(false));
});

describe('U6 canSplit', () => {
  it.each([
    ['8S 8D', 1, undefined, true], ['KS 10D', 1, undefined, true], ['JS QH', 3, undefined, true],
    ['AS AH', 1, undefined, true], ['8S 8D', 4, undefined, false],
    ['AS AH', 2, { fromSplitAces: true }, false], ['8S 9D', 1, undefined, false], ['AS KD', 1, undefined, false],
    ['8S 8D 8H', 1, undefined, false], ['8S 8D', 1, { bankroll: 5, bet: 10 }, false],
    ['8S 8D', 1, { bankroll: 10, bet: 10 }, true],
  ])('U6 canSplit(%s, %i, %o) -> %s', (cards, n, opts, want) => {
    expect(canSplit(h(cards), n, opts)).toBe(want);
  });
});

describe('U7 canDouble', () => {
  it.each([
    ['5S 6H', 990, 10, undefined, true], ['7S 5H', 990, 10, undefined, true], ['AS 7H', 990, 10, undefined, true],
    ['8D 3H', 980, 10, undefined, true], ['5S 6H', 10, 10, undefined, true], ['5S 6H', 5, 10, undefined, false],
    ['5S 3H 3D', 990, 10, undefined, false], ['AS 9H', 980, 10, { fromSplitAces: true }, false],
    ['KS AS', 980, 10, undefined, false],
  ])('U7 canDouble(%s, %i, %i, %o) -> %s', (cards, bank, bet, opts, want) => {
    expect(canDouble(h(cards), bank, bet, opts)).toBe(want);
  });
});

describe('U8 outcome', () => {
  it.each([
    ['AS KD', '10S 7H', undefined, 'blackjack'], ['AS KD', 'AH QC', undefined, 'push'],
    ['AS KD', '7S 7H 7D', undefined, 'blackjack'], ['AS KD', '10S 7H', { fromSplit: true }, 'win'],
    ['AS KD', 'AH QC', { fromSplit: true }, 'lose'], ['7S 7H 7D', 'AH QC', undefined, 'lose'],
    ['7S 7H 7D', '10S 5H 6D', undefined, 'push'], ['10S 6H 8D', '10H 6C 9S', undefined, 'bust'],
    ['10S 2D', '6H 10C KS', undefined, 'win'], ['10S 7D', '10H 7C', undefined, 'push'],
    ['AS 6D', '10H 7C', undefined, 'push'], ['10S 7D', '10H 8C', undefined, 'lose'],
    ['10S 9D', '10H 8C', undefined, 'win'],
  ])('U8 outcome(%s vs %s, %o) -> %s', (pl, dl, opts, want) => {
    expect(outcome(h(pl), h(dl), opts)).toBe(want);
  });
});

describe('U9 payout', () => {
  it.each([
    ['blackjack', 10, 25], ['win', 10, 20], ['push', 10, 10], ['lose', 10, 0], ['bust', 10, 0],
    ['blackjack', 5, 12.5], ['blackjack', 15, 37.5], ['win', 20, 40],
  ])('U9 payout(%s, %i) -> %d', (o, bet, want) => expect(payout(o, bet)).toBe(want));
  it('U9 payout("surrender") throws Error', () => expect(() => payout('surrender', 10)).toThrow(Error));
});

describe('U10 isValidBet', () => {
  it.each([
    [5, 1000, true], [1000, 1000, true], [5, 5, true], [4, 1000, false], [0, 1000, false],
    [1005, 1000, false], [7.5, 1000, false], [5, 4.5, false],
  ])('U10 isValidBet(%d, %d) -> %s', (bet, bank, want) => expect(isValidBet(bet, bank)).toBe(want));
});

describe('U11 needsReshuffle and shoe rules', () => {
  it.each([[312, false], [79, false], [78, true], [0, true]])('U11 needsReshuffle(%i) -> %s', (n, want) => {
    expect(needsReshuffle(n)).toBe(want);
  });

  it('U11 R1 80 left, round uses 5: no reshuffle mid-round, reshuffle before next deal', async () => {
    const shoe = createShoe({ forceLocal: true });
    await shoe.init();
    expect(shoe.remaining()).toBe(312);
    await shoe.draw(232);
    expect(shoe.remaining()).toBe(80);
    // round start check: not low yet
    expect((await shoe.reshuffleIfLow(78)).shuffled).toBe(false);
    await shoe.draw(4);
    await shoe.draw(1); // passes 78 mid-round; draw must not reshuffle
    expect(shoe.remaining()).toBe(75);
    const res = await shoe.reshuffleIfLow(78); // between rounds
    expect(res.shuffled).toBe(true);
    expect(shoe.remaining()).toBe(312);
  });

  it('U11 R2 round ends with 79 left: no reshuffle, next round deals from the same shoe', async () => {
    const shoe = createShoe({ forceLocal: true });
    await shoe.init();
    await shoe.draw(233);
    expect(shoe.remaining()).toBe(79);
    expect((await shoe.reshuffleIfLow(78)).shuffled).toBe(false);
    expect(shoe.remaining()).toBe(79);
  });

  it('U11 R3 after a reshuffle the shoe has 312 cards (local and API)', async () => {
    const local = createLocalShoe();
    local.draw(250);
    local.reshuffle();
    expect(local.remaining()).toBe(312);

    const client = {
      newShoe: async () => ({ deckId: 'test', remaining: 312 }),
      draw: async (_id, n) => ({ cards: Array.from({ length: n }, () => ({ rank: '5', suit: 'S' })), remaining: 70 }),
      reshuffle: async () => ({ remaining: 312 }),
    };
    const api = createShoe({ client });
    await api.init();
    await api.draw(4);
    expect(api.remaining()).toBe(70);
    const res = await api.reshuffleIfLow(78);
    expect(res).toMatchObject({ mode: 'api', remaining: 312, shuffled: true });
  });
});

describe('U12 RULES constant', () => {
  it('U12 RULES deep-equals the spec', () => {
    expect(RULES).toEqual({
      decks: 6, shoeSize: 312, minBet: 5, startingBankroll: 1000, maxHands: 4, reshuffleAt: 78,
      blackjackPayout: 1.5, dealerHitsSoft17: false,
    });
  });
});
