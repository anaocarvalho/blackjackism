// Round state machine (docs/architecture.md). Pure: no DOM, no timers, no network.
// Money is in dollars; a stake leaves the bankroll when it is placed (deal, double, split).
// An action that isn't valid for the current phase returns the state unchanged.
import {
  canDouble,
  canHit,
  canSplit,
  dealerPeeks,
  dealerShouldHit,
  handTotal,
  isBlackjack,
  isBust,
  isValidBet,
  outcome,
  payout,
} from '../rules/index.js';
import { STARTING_BANKROLL, MIN_BET } from './constants.js';

export function createInitialState({ bankroll = STARTING_BANKROLL } = {}) {
  return {
    phase: 'loading', // 'loading'|'betting'|'dealing'|'playerTurn'|'dealerTurn'|'settled'
    bankroll,
    bet: 0,
    hands: [],
    activeHand: 0,
    dealer: { cards: [], holeHidden: true },
    shoe: { mode: 'api', remaining: 0, ready: false },
    message: null, // toast: { title, body }
    busy: false,
    lastBet: 0, // base bet of the last round (rebet never uses doubled or split totals)
    round: 0, // increments per deal; used for keys and one-shot effects
    nextHandId: 1,
    roundStake: 0, // every stake taken this round (initial + splits + doubles)
    roundReturned: 0, // everything returned at settlement
  };
}

function newHand(state, cards, bet, extra = {}) {
  return {
    id: state.nextHandId + (extra.offset ?? 0),
    cards,
    bet,
    doubled: false,
    fromSplit: false,
    splitAces: false,
    done: false,
    result: null,
    returned: 0,
    ...extra,
  };
}

/** Auto-stand: 21 or more, doubled, or split aces. */
function autoDone(hand) {
  return hand.done || handTotal(hand.cards).total >= 21 || hand.doubled || hand.splitAces;
}

function settle(state) {
  let returned = 0;
  const hands = state.hands.map((hand) => {
    const result = outcome(hand.cards, state.dealer.cards, { fromSplit: hand.fromSplit });
    const back = payout(result, hand.bet);
    returned += back;
    return { ...hand, done: true, result, returned: back };
  });
  return {
    ...state,
    phase: 'settled',
    hands,
    dealer: { ...state.dealer, holeHidden: false },
    bankroll: state.bankroll + returned,
    roundReturned: returned,
    busy: false,
  };
}

/** Move to the next hand that isn't done; otherwise dealer turn (or settle if every hand bust). */
function advance(state) {
  const next = state.hands.findIndex((h) => !h.done);
  if (next !== -1) return { ...state, activeHand: next };
  if (state.hands.every((h) => isBust(h.cards))) return settle(state);
  return { ...state, phase: 'dealerTurn', dealer: { ...state.dealer, holeHidden: false } };
}

function replaceActive(state, hand) {
  const hands = state.hands.slice();
  hands[state.activeHand] = hand;
  return { ...state, hands };
}

function activeHandOf(state) {
  return state.hands[state.activeHand];
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'READY': {
      if (state.phase !== 'loading') return state;
      const bankroll = action.bankroll ?? state.bankroll;
      return {
        ...state,
        phase: 'betting',
        bankroll,
        shoe: { ...state.shoe, ...(action.shoe ?? {}) },
      };
    }

    case 'ADD_CHIP': {
      if (state.phase !== 'betting') return state;
      const amount = action.amount;
      if (!(amount > 0) || state.bet + amount > state.bankroll) return state;
      return { ...state, bet: state.bet + amount };
    }

    case 'CLEAR_BET':
      if (state.phase !== 'betting') return state;
      return { ...state, bet: 0 };

    case 'DEAL_START': {
      if (state.phase !== 'betting' || !isValidBet(state.bet, state.bankroll)) return state;
      return {
        ...state,
        phase: 'dealing',
        bankroll: state.bankroll - state.bet,
        lastBet: state.bet,
        roundStake: state.bet,
        roundReturned: 0,
        hands: [],
        activeHand: 0,
        dealer: { cards: [], holeHidden: true },
        busy: true,
        round: state.round + 1,
      };
    }

    case 'CARDS_DEALT': {
      if (state.phase !== 'dealing') return state;
      const [p1, d1, p2, d2] = action.cards;
      const hand = newHand(state, [p1, p2], state.bet);
      const dealerCards = [d1, d2];
      let next = {
        ...state,
        hands: [hand],
        activeHand: 0,
        nextHandId: state.nextHandId + 1,
        dealer: { cards: dealerCards, holeHidden: true },
        busy: false,
      };
      const dealerBJ = dealerPeeks(d1) && isBlackjack(dealerCards);
      if (dealerBJ || isBlackjack(hand.cards)) return settle(next);
      next = { ...next, phase: 'playerTurn' };
      return next;
    }

    case 'HIT': {
      if (state.phase !== 'playerTurn') return state;
      const hand = activeHandOf(state);
      if (!hand || !canHit(hand.cards, { doubled: hand.doubled, fromSplitAces: hand.splitAces })) return state;
      const updated = { ...hand, cards: [...hand.cards, action.card] };
      updated.done = autoDone(updated);
      const next = replaceActive(state, updated);
      return updated.done ? advance(next) : next;
    }

    case 'STAND': {
      if (state.phase !== 'playerTurn') return state;
      const hand = activeHandOf(state);
      if (!hand) return state;
      return advance(replaceActive(state, { ...hand, done: true }));
    }

    case 'DOUBLE': {
      if (state.phase !== 'playerTurn') return state;
      const hand = activeHandOf(state);
      if (!hand || !canDouble(hand.cards, state.bankroll, hand.bet, { fromSplitAces: hand.splitAces })) return state;
      const updated = {
        ...hand,
        cards: [...hand.cards, action.card],
        bet: hand.bet * 2,
        doubled: true,
        done: true,
      };
      return advance({
        ...replaceActive(state, updated),
        bankroll: state.bankroll - hand.bet,
        roundStake: state.roundStake + hand.bet,
      });
    }

    case 'SPLIT': {
      if (state.phase !== 'playerTurn') return state;
      const i = state.activeHand;
      const hand = state.hands[i];
      if (
        !hand ||
        !canSplit(hand.cards, state.hands.length, {
          bankroll: state.bankroll,
          bet: hand.bet,
          fromSplitAces: hand.splitAces,
        })
      ) {
        return state;
      }
      const [c1, c2] = action.cards;
      const aces = hand.cards[0].rank === 'A';
      const left = { ...hand, cards: [hand.cards[0], c1], fromSplit: true, splitAces: aces, done: false };
      const right = newHand(state, [hand.cards[1], c2], hand.bet, { fromSplit: true, splitAces: aces });
      left.done = autoDone(left);
      right.done = autoDone(right);
      const hands = [...state.hands.slice(0, i), left, right, ...state.hands.slice(i + 1)];
      const next = {
        ...state,
        hands,
        nextHandId: state.nextHandId + 1,
        bankroll: state.bankroll - hand.bet,
        roundStake: state.roundStake + hand.bet,
      };
      return left.done ? advance(next) : next;
    }

    case 'DEALER_DRAW':
      // S17 lives in the reducer too, so a stray dispatch can't make the dealer hit a 17 (rules review F2).
      if (state.phase !== 'dealerTurn' || !dealerShouldHit(state.dealer.cards)) return state;
      return { ...state, dealer: { ...state.dealer, cards: [...state.dealer.cards, action.card] } };

    case 'SETTLE':
      if (state.phase !== 'dealerTurn' || dealerShouldHit(state.dealer.cards)) return state;
      return settle(state);

    case 'NEXT_ROUND': {
      if (state.phase !== 'settled') return state;
      const canRebet = state.lastBet >= MIN_BET && state.lastBet <= state.bankroll;
      return {
        ...state,
        phase: 'betting',
        hands: [],
        activeHand: 0,
        dealer: { cards: [], holeHidden: true },
        bet: canRebet ? state.lastBet : 0,
        roundStake: 0,
        roundReturned: 0,
      };
    }

    case 'RESET_BANKROLL':
      if (state.phase !== 'betting' && state.phase !== 'settled') return state;
      return {
        ...state,
        phase: 'betting',
        bankroll: STARTING_BANKROLL,
        bet: 0,
        hands: [],
        activeHand: 0,
        dealer: { cards: [], holeHidden: true },
        roundStake: 0,
        roundReturned: 0,
      };

    case 'SHOE_UPDATED':
      return { ...state, shoe: { ...state.shoe, mode: action.mode, remaining: action.remaining, ready: true } };

    case 'SET_BUSY':
      return { ...state, busy: Boolean(action.busy) };

    case 'NOTICE':
      return { ...state, message: action.message };

    case 'DISMISS_NOTICE':
      return { ...state, message: null };

    default:
      return state;
  }
}
