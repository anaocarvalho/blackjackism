// localStorage helpers. Play money and preferences only; every access is wrapped in try/catch
// because storage can be blocked (private mode). Keys use the "blackjackism:" prefix (Ace's ruling).
import { STARTING_BANKROLL } from './constants.js';

export const BANKROLL_KEY = 'blackjackism:v1';
export const PREF_KEYS = {
  fastPlay: 'blackjackism:fastPlay',
  seenWelcome: 'blackjackism:seenWelcome',
  hintDouble: 'blackjackism:hint.double',
  hintSplit: 'blackjackism:hint.split',
  hintSoft: 'blackjackism:hint.soft',
};
export const OFFLINE_TOAST_KEY = 'blackjackism:offlineToastShown'; // sessionStorage

function store(kind = 'localStorage') {
  try {
    return globalThis[kind] ?? null;
  } catch {
    return null;
  }
}

/** Saved bankroll, or $1,000 when missing or invalid. Second value says whether anything was saved. */
export function loadBankrollInfo() {
  try {
    const raw = store()?.getItem(BANKROLL_KEY);
    if (raw == null) return { bankroll: STARTING_BANKROLL, saved: false };
    const data = JSON.parse(raw);
    const n = data?.bankroll;
    if (typeof n === 'number' && Number.isFinite(n) && n >= 0) return { bankroll: n, saved: true };
  } catch {
    /* fall through */
  }
  return { bankroll: STARTING_BANKROLL, saved: false };
}

export function loadBankroll() {
  return loadBankrollInfo().bankroll;
}

export function saveBankroll(bankroll) {
  try {
    store()?.setItem(BANKROLL_KEY, JSON.stringify({ bankroll }));
  } catch {
    /* storage blocked: play continues, bankroll just isn't remembered */
  }
}

export function loadFlag(key, kind) {
  try {
    return store(kind)?.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function saveFlag(key, value, kind) {
  try {
    if (value) store(kind)?.setItem(key, 'true');
    else store(kind)?.removeItem(key);
  } catch {
    /* ignore */
  }
}
