// The only thing components use (docs/architecture.md). Owns the shoe, async draws, the input
// lock and the timing of each step. Timings and announcements are injected by App, so this file
// stays free of DOM code: `motion()` returns Kai's durations in ms, `announce(text)` speaks.
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createShoe } from '../api/shoe.js';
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
  needsReshuffle,
} from '../rules/index.js';
import { CHIPS, MIN_BET, RESHUFFLE_AT, STARTING_BANKROLL } from './constants.js';
import { createInitialState, gameReducer } from './gameReducer.js';
import { cardName, formatMoney } from './format.js';
import { dealAnnouncement, resultAnnouncement, roundSummary, shortTotal } from './messages.js';
import {
  loadBankrollInfo,
  loadFlag,
  OFFLINE_TOAST_KEY,
  PREF_KEYS,
  saveBankroll,
  saveFlag,
} from './storage.js';

const DEFAULT_MOTION = () => ({
  press: 0, fast: 0, card: 0, flip: 0, result: 0, stagger: 0, dealerPause: 0, shake: 0, shuffleMin: 0, reduced: true,
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

export const OFFLINE_NOTICE = {
  title: 'Playing with an offline deck',
  body: 'Cards are shuffled on your device. Everything else works the same.',
};

const HINTS = {
  double: { key: PREF_KEYS.hintDouble, text: 'Tip: Double = double your bet, take one card, then stand.' },
  split: { key: PREF_KEYS.hintSplit, text: 'Tip: Split = turn a pair into two hands, each with its own bet.' },
  soft: { key: PREF_KEYS.hintSoft, text: 'Tip: Soft = an ace counting as 11. One more card can’t bust it.' },
};

function readTestHooks() {
  try {
    const params = new URLSearchParams(globalThis.location?.search ?? '');
    const stack = (params.get('stack') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return { forceLocal: params.get('shoe') === 'local', stack };
  } catch {
    return { forceLocal: false, stack: [] };
  }
}

export function useGame({ motion = DEFAULT_MOTION, announce = () => {} } = {}) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const shoeRef = useRef(null);
  const initRef = useRef(Promise.resolve());
  const offlinePendingRef = useRef(false);
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const announceRef = useRef(announce);
  announceRef.current = announce;

  // Input lock: a counter so overlapping sequences (player action -> dealer turn) don't unlock early.
  const lockCount = useRef(0);
  const [locked, setLocked] = useState(false);
  const acquire = () => {
    lockCount.current += 1;
    setLocked(true);
  };
  const release = () => {
    lockCount.current = Math.max(0, lockCount.current - 1);
    if (lockCount.current === 0) setLocked(false);
  };

  // UI-only sequencing state (never stored, never persisted).
  const [ui, setUi] = useState({ status: null, holdHole: false, slowDeal: false, dealSeq: false });
  const patchUi = (patch) => setUi((u) => ({ ...u, ...patch }));
  const [returning, setReturning] = useState(false); // "Welcome back" status until first chip
  const [freshReset, setFreshReset] = useState(false);
  const [hint, setHint] = useState(null);
  const hintRef = useRef(null);
  hintRef.current = hint;
  const [hintFlags, setHintFlags] = useState(() => ({
    double: loadFlag(PREF_KEYS.hintDouble),
    split: loadFlag(PREF_KEYS.hintSplit),
    soft: loadFlag(PREF_KEYS.hintSoft),
  }));

  const say = (text) => announceRef.current?.(text);

  // ---------- start-up: bankroll first (table usable at once), shoe in the background ----------
  useEffect(() => {
    if (shoeRef.current) return; // StrictMode mounts twice: create the shoe once
    const { forceLocal, stack } = readTestHooks();
    const shoe = createShoe({ forceLocal, stack });
    shoeRef.current = shoe;
    const { bankroll, saved } = loadBankrollInfo();
    setReturning(saved);
    dispatch({ type: 'READY', bankroll, shoe: { mode: shoe.mode(), remaining: 0, ready: false } });
    initRef.current = shoe.init().then((res) => {
      dispatch({ type: 'SHOE_UPDATED', mode: res.mode, remaining: res.remaining });
      if (res.fellBack) offlinePendingRef.current = true; // Kai: toast on the first deal
      return res;
    });
  }, []);

  // Persist the bankroll whenever it changes outside 'loading' (decision 0005, rules review F1).
  // Stakes leave the bankroll at DEAL_START, DOUBLE and SPLIT, so they are saved at once: a round
  // left mid-way by a reload is forfeited. Never save while loading, or the default $1,000 would
  // overwrite the saved bankroll before READY loads it.
  useEffect(() => {
    if (state.phase !== 'loading') saveBankroll(state.bankroll);
  }, [state.phase, state.bankroll]);

  const offlineShownMemory = useRef(false);
  const showOffline = useCallback(() => {
    if (loadFlag(OFFLINE_TOAST_KEY, 'sessionStorage') || offlineShownMemory.current) return;
    offlineShownMemory.current = true;
    saveFlag(OFFLINE_TOAST_KEY, true, 'sessionStorage');
    dispatch({ type: 'NOTICE', message: OFFLINE_NOTICE });
  }, []);

  const afterDraw = (res) => {
    dispatch({ type: 'SHOE_UPDATED', mode: res.mode, remaining: res.remaining });
    if (res.fellBack) showOffline();
  };

  const draw = async (n) => {
    const res = await shoeRef.current.draw(n);
    afterDraw(res);
    return res.cards.map((card, i) => ({ ...card, seq: i }));
  };

  // Consumes the current one-time hint when the player acts.
  const consumeHint = () => {
    const h = hintRef.current;
    if (!h) return;
    saveFlag(HINTS[h].key, true);
    setHintFlags((f) => ({ ...f, [h]: true }));
    setHint(null);
  };

  /** If the round ended without a dealer turn (every hand bust), flip the hole card before results. */
  const finishPlayerAction = async () => {
    const m = motionRef.current();
    if (stateRef.current.phase === 'settled') {
      patchUi({ holdHole: false });
      await wait(m.flip);
      say(`Dealer reveals ${cardName(stateRef.current.dealer.cards[1])}.`);
    }
  };

  // ---------- derived values ----------
  const { phase, hands, activeHand, bankroll, bet, dealer } = state;
  const active = phase === 'playerTurn' ? hands[activeHand] : null;
  const free = !locked && !state.busy;

  const outOfChips =
    ((phase === 'betting' && bet === 0) || phase === 'settled') && bankroll < MIN_BET;

  const can = useMemo(() => {
    const addChip = (amount) => {
      if (!free || outOfChips) return false;
      if (phase === 'betting') return bet + amount <= bankroll;
      if (phase === 'settled') return amount <= bankroll;
      return false;
    };
    const handOpts = active ? { fromSplitAces: active.splitAces } : {};
    const doubleByRule = !!active && canDouble(active.cards, Infinity, 0, handOpts);
    const splitByRule = !!active && canSplit(active.cards, hands.length, handOpts);
    return {
      addChip,
      clearBet: free && phase === 'betting' && bet > 0,
      deal: free && phase === 'betting' && isValidBet(bet, bankroll),
      hit: free && !!active && canHit(active.cards, { doubled: active.doubled, fromSplitAces: active.splitAces }),
      stand: free && !!active,
      double: free && !!active && canDouble(active.cards, bankroll, active.bet, handOpts),
      split:
        free &&
        !!active &&
        canSplit(active.cards, hands.length, { bankroll, bet: active.bet, fromSplitAces: active.splitAces }),
      // Rule allows it but the bankroll doesn't: shown as aria-disabled with a reason (MI-7).
      doubleNoFunds: !!active && doubleByRule && bankroll < active.bet,
      splitNoFunds: !!active && splitByRule && bankroll < active.bet,
      rebet: free && phase === 'settled' && state.lastBet >= MIN_BET && state.lastBet <= bankroll,
      nextRound: free && phase === 'settled',
      resetBankroll: free && (phase === 'betting' || phase === 'settled'),
    };
  }, [free, outOfChips, phase, bet, bankroll, active, hands.length, state.lastBet]);

  const dealerHoleHidden = dealer.holeHidden || ui.holdHole;
  const totals = useMemo(() => {
    const visibleDealer = dealerHoleHidden ? dealer.cards.slice(0, 1) : dealer.cards;
    const dt = handTotal(visibleDealer);
    return {
      hands: hands.map((h) => {
        const t = handTotal(h.cards);
        return { ...t, blackjack: isBlackjack(h.cards, { fromSplit: h.fromSplit }), bust: t.total > 21 };
      }),
      dealer: { ...dt, blackjack: !dealerHoleHidden && isBlackjack(dealer.cards), bust: dt.total > 21 },
    };
  }, [hands, dealer.cards, dealerHoleHidden]);

  const showResult = phase === 'settled' && !locked;
  const summary = phase === 'settled' && hands.length ? roundSummary(state) : null;

  // Bankroll shown to the player = available chips. While betting the bet is already "on the
  // table"; while the result is still animating, returns haven't landed yet.
  const displayBankroll =
    phase === 'betting'
      ? bankroll - bet
      : phase === 'settled' && !showResult
        ? bankroll - state.roundReturned
        : bankroll;

  // ---------- one-time hints (H1-H3) ----------
  useEffect(() => {
    if (phase !== 'playerTurn' || locked || !active) {
      if (phase !== 'playerTurn') setHint(null);
      return;
    }
    if (hint) return;
    if (can.split && !hintFlags.split) setHint('split');
    else if (can.double && !hintFlags.double) setHint('double');
    else if (handTotal(active.cards).soft && !hintFlags.soft) setHint('soft');
  }, [phase, locked, active, can.split, can.double, hintFlags, hint]);

  // ---------- result announcement ----------
  const announcedRound = useRef(0);
  useEffect(() => {
    if (!showResult || announcedRound.current === state.round) return;
    announcedRound.current = state.round;
    const s = stateRef.current;
    if (s.bankroll < MIN_BET) {
      say(`${resultAnnouncement(s)} Out of chips. Reset to ${formatMoney(STARTING_BANKROLL)} is available.`);
    } else {
      say(resultAnnouncement(s));
    }
  }, [showResult, state.round]);

  // ---------- dealer turn (one running loop only) ----------
  const dealerRunning = useRef(false);
  useEffect(() => {
    if (phase !== 'dealerTurn' || dealerRunning.current) return;
    dealerRunning.current = true;
    (async () => {
      // Let the player's last card land first (their action holds its own lock).
      while (lockCount.current > 0) await wait(20);
      acquire();
      try {
        const m = motionRef.current();
        patchUi({ status: 'dealer', holdHole: false });
        await wait(m.flip);
        let cards = stateRef.current.dealer.cards;
        say(`Dealer reveals ${cardName(cards[1])}. Dealer has ${shortTotal(cards)}.`);
        while (dealerShouldHit(cards)) {
          await wait(m.dealerPause);
          const [card] = await draw(1);
          cards = [...cards, card];
          dispatch({ type: 'DEALER_DRAW', card });
          await wait(m.card);
          const t = handTotal(cards).total;
          say(t > 21 ? `Dealer draws ${cardName(card)}. Dealer busts with ${t}.` : `Dealer draws ${cardName(card)}. Dealer has ${shortTotal(cards)}.`);
        }
        dispatch({ type: 'SETTLE' });
        patchUi({ status: null });
      } finally {
        dealerRunning.current = false;
        release();
      }
    })();
  }, [phase]);

  // ---------- actions (each re-checks `can` and the lock, so a double click never draws twice) ----------
  const guard = () => lockCount.current === 0 && !stateRef.current.busy;

  const runDeal = async ({ fromResult = false } = {}) => {
    acquire();
    try {
      consumeHint();
      setReturning(false);
      setFreshReset(false);
      if (fromResult) dispatch({ type: 'NEXT_ROUND' });
      dispatch({ type: 'DEAL_START' });
      patchUi({ dealSeq: true });
      const m0 = motionRef.current();
      await wait(m0.fast); // previous cards fade (MI-4 / MI-18)
      await initRef.current;
      if (offlinePendingRef.current) {
        offlinePendingRef.current = false;
        showOffline();
      }
      const shoe = shoeRef.current;
      if (needsReshuffle(shoe.remaining())) {
        patchUi({ status: 'shuffling' });
        say('Shuffling the shoe.');
        const [res] = await Promise.all([shoe.reshuffleIfLow(RESHUFFLE_AT), wait(motionRef.current().shuffleMin)]);
        afterDraw(res);
      }
      patchUi({ status: null, holdHole: true });
      const slowTimer = setTimeout(() => patchUi({ slowDeal: true }), 300);
      let cards;
      try {
        cards = await draw(4);
      } finally {
        clearTimeout(slowTimer);
        patchUi({ slowDeal: false });
      }
      dispatch({ type: 'CARDS_DEALT', cards });
      const m = motionRef.current();
      await wait(3 * m.stagger + m.card); // last card lands (MI-4)
      const [p1, d1, p2, d2] = cards;
      say(dealAnnouncement([p1, p2], d1));
      if (dealerPeeks(d1)) {
        patchUi({ status: 'peek' });
        say('Dealer checks for blackjack.');
        await wait(m.dealerPause);
      }
      const dealerBJ = dealerPeeks(d1) && isBlackjack([d1, d2]);
      if (dealerBJ || isBlackjack([p1, p2])) {
        patchUi({ status: null, holdHole: false });
        await wait(m.flip);
        say(`Dealer reveals ${cardName(d2)}.`);
      }
      patchUi({ status: null, holdHole: false });
    } finally {
      patchUi({ dealSeq: false });
      release();
    }
  };

  const actions = {
    addChip(amount) {
      if (!guard() || !can.addChip(amount)) return false;
      setReturning(false);
      setFreshReset(false);
      if (stateRef.current.phase === 'settled') {
        dispatch({ type: 'NEXT_ROUND' });
        dispatch({ type: 'CLEAR_BET' });
      }
      dispatch({ type: 'ADD_CHIP', amount });
      return true;
    },
    clearBet() {
      if (!guard() || !can.clearBet) return;
      dispatch({ type: 'CLEAR_BET' });
      say(`Bet cleared. Bankroll ${formatMoney(stateRef.current.bankroll)}.`);
    },
    deal() {
      if (!guard() || !can.deal) return;
      runDeal();
    },
    rebet() {
      if (!guard() || !can.rebet) return;
      runDeal({ fromResult: true });
    },
    newBet() {
      if (!guard() || !can.nextRound) return;
      dispatch({ type: 'NEXT_ROUND' });
      dispatch({ type: 'CLEAR_BET' });
    },
    nextRound() {
      if (!guard() || !can.nextRound) return;
      dispatch({ type: 'NEXT_ROUND' });
    },
    async hit() {
      if (!guard() || !can.hit) return;
      acquire();
      try {
        consumeHint();
        patchUi({ holdHole: true });
        const before = stateRef.current.hands[stateRef.current.activeHand].cards;
        const [card] = await draw(1);
        dispatch({ type: 'HIT', card });
        const m = motionRef.current();
        await wait(m.card);
        const cards = [...before, card];
        const t = handTotal(cards).total;
        if (t > 21) {
          say(`You draw ${cardName(card)}. Bust with ${t}.`);
          await wait(m.shake + m.dealerPause);
        } else {
          say(`You draw ${cardName(card)}. ${shortTotal(cards)}.`);
          if (t === 21) await wait(m.dealerPause);
        }
        await finishPlayerAction();
      } finally {
        patchUi({ holdHole: false });
        release();
      }
    },
    async stand() {
      if (!guard() || !can.stand) return;
      acquire();
      try {
        consumeHint();
        patchUi({ holdHole: true });
        dispatch({ type: 'STAND' });
        await wait(motionRef.current().fast);
      } finally {
        patchUi({ holdHole: false });
        release();
      }
    },
    async double() {
      if (!guard() || !can.double) return;
      acquire();
      try {
        consumeHint();
        patchUi({ holdHole: true });
        const s = stateRef.current;
        const hand = s.hands[s.activeHand];
        const m = motionRef.current();
        await wait(m.card); // the matching stake flies in first (MI-11)
        const [card] = await draw(1);
        dispatch({ type: 'DOUBLE', card });
        await wait(m.card);
        const cards = [...hand.cards, card];
        const t = handTotal(cards).total;
        say(`Double. Bet ${formatMoney(hand.bet * 2)}. You draw ${cardName(card)}. ${t > 21 ? `Bust with ${t}` : shortTotal(cards)}.`);
        await wait((t > 21 ? m.shake : 0) + m.dealerPause);
        await finishPlayerAction();
      } finally {
        patchUi({ holdHole: false });
        release();
      }
    },
    async split() {
      if (!guard() || !can.split) return;
      acquire();
      try {
        consumeHint();
        patchUi({ holdHole: true });
        const s = stateRef.current;
        const i = s.activeHand;
        const hand = s.hands[i];
        const m = motionRef.current();
        await wait(m.card); // cards slide apart (MI-10)
        const cards = await draw(2);
        dispatch({ type: 'SPLIT', cards });
        await wait(m.stagger + m.card);
        const count = s.hands.length + 1;
        const left = [hand.cards[0], cards[0]];
        if (hand.cards[0].rank === 'A') {
          say(`Split into ${count} hands. Split aces get one card each.`);
          await wait(m.dealerPause);
        } else {
          say(`Split into ${count} hands. Hand ${i + 1} of ${count}: ${left.map(cardName).join(', ')}, ${shortTotal(left)}.`);
        }
        await finishPlayerAction();
      } finally {
        patchUi({ holdHole: false });
        release();
      }
    },
    resetBankroll() {
      if (!guard() || !can.resetBankroll) return false;
      dispatch({ type: 'RESET_BANKROLL' });
      saveBankroll(STARTING_BANKROLL);
      setFreshReset(true);
      setReturning(false);
      say(`Bankroll reset to ${formatMoney(STARTING_BANKROLL)}.`);
      return true;
    },
    dismissNotice() {
      dispatch({ type: 'DISMISS_NOTICE' });
    },
    resetHints() {
      for (const h of Object.values(HINTS)) saveFlag(h.key, false);
      setHintFlags({ double: false, split: false, soft: false });
    },
  };

  // ---------- status line (Kai §3) ----------
  let status = '';
  if (ui.status === 'shuffling') status = 'Shuffling the shoe…';
  else if (ui.status === 'peek') status = 'Dealer checks for blackjack…';
  else if (ui.status === 'dealer') status = 'Dealer plays…';
  else if (phase === 'dealing' || ui.dealSeq) status = ui.slowDeal ? 'Dealing…' : '';
  else if (outOfChips && (phase === 'betting' || showResult)) status = 'Out of chips';
  else if (phase === 'betting') {
    if (bet > 0) status = `Bet ${formatMoney(bet)} · Deal when ready`;
    else if (freshReset) status = `Fresh bankroll · ${formatMoney(STARTING_BANKROLL)}. Tap chips to place a bet`;
    else if (returning) status = `Welcome back · Bankroll ${formatMoney(bankroll)}`;
    else status = 'Tap chips to place a bet';
  } else if (phase === 'playerTurn' && active) {
    const t = shortTotal(active.cards);
    status = hands.length > 1 ? `Hand ${activeHand + 1} of ${hands.length}: ${t}` : `Your move: ${t}`;
  } else if (phase === 'settled' && showResult && summary) status = summary.status;

  return {
    state,
    can,
    totals,
    actions,
    view: {
      locked,
      showResult,
      summary,
      outOfChips,
      displayBankroll,
      dealerHoleHidden,
      status,
      hint: hint ? HINTS[hint].text : null,
      uiStatus: ui.status,
      slowDeal: ui.slowDeal,
      shuffling: ui.status === 'shuffling' || !state.shoe.ready,
      chips: CHIPS,
      isBust,
    },
  };
}
