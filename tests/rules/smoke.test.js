// Riley's smoke test for src/rules (a sample of Dex's cases). Quinn owns the full suite.
import { describe, expect, it } from 'vitest';
import {
  RULES, canDouble, canHit, canSplit, dealerPeeks, dealerShouldHit, handTotal,
  isBlackjack, isBust, isValidBet, needsReshuffle, outcome, payout,
} from '../../src/rules/index.js';

// Dex's notation: last char is the suit, the rest is the rank.
const c = (s) => ({ rank: s.slice(0, -1), suit: s.slice(-1) });
const h = (str) => (str ? str.split(' ').map(c) : []);

describe('handTotal (U1 sample)', () => {
  it.each([
    ['', 0, false], ['AS 6H', 17, true], ['AS 6H 10D', 17, false], ['AS AH KD', 12, false],
    ['AS AH AD AC', 14, true], ['10S 6H AD AC AH', 19, false], ['KS QH 2D', 22, false],
  ])('%s -> %i', (cards, total, soft) => {
    expect(handTotal(h(cards))).toEqual({ total, soft });
  });
  it('throws TypeError on a bad rank', () => {
    expect(() => handTotal([{ rank: 'T', suit: 'S' }])).toThrow(TypeError);
  });
});

describe('classes and dealer', () => {
  it('blackjack only on 2 unsplit cards', () => {
    expect(isBlackjack(h('KD AS'))).toBe(true);
    expect(isBlackjack(h('AS KD'), { fromSplit: true })).toBe(false);
    expect(isBust(h('AS AH KD'))).toBe(false);
  });
  it('S17 and peek', () => {
    expect(dealerShouldHit(h('AS 6H'))).toBe(false);
    expect(dealerShouldHit(h('AS 5H 10D'))).toBe(true);
    expect(dealerPeeks(c('10H'))).toBe(true);
    expect(dealerPeeks(c('9S'))).toBe(false);
  });
});

describe('actions', () => {
  it('hit, split, double', () => {
    expect(canHit(h('AS AH 9D'))).toBe(false);
    expect(canSplit(h('KS 10D'), 1)).toBe(true);
    expect(canSplit(h('8S 8D'), 4)).toBe(false);
    expect(canSplit(h('8S 8D'), 1, { bankroll: 5, bet: 10 })).toBe(false);
    expect(canDouble(h('5S 6H'), 10, 10)).toBe(true);
    expect(canDouble(h('KS AS'), 980, 10)).toBe(false);
    expect(isValidBet(7.5, 1000)).toBe(false);
    expect(needsReshuffle(78)).toBe(true);
  });
});

describe('outcome and payout', () => {
  it('follows the §4.1 order', () => {
    expect(outcome(h('AS KD'), h('7S 7H 7D'))).toBe('blackjack');
    expect(outcome(h('AS KD'), h('AH QC'), { fromSplit: true })).toBe('lose');
    expect(outcome(h('10S 6H 8D'), h('10H 6C 9S'))).toBe('bust');
    expect(outcome(h('AS 6D'), h('10H 7C'))).toBe('push');
  });
  it('returns stake included', () => {
    expect(payout('blackjack', 5)).toBe(12.5);
    expect(payout('win', 20)).toBe(40);
    expect(() => payout('surrender', 10)).toThrow(Error);
  });
  it('RULES', () => {
    expect(RULES).toEqual({ decks: 6, shoeSize: 312, minBet: 5, startingBankroll: 1000, maxHands: 4, reshuffleAt: 78, blackjackPayout: 1.5, dealerHitsSoft17: false });
  });
});
