// The only file that knows the Deck of Cards API (docs/decisions/0003, docs/architecture.md).
// No retries here: shoe.js decides what to do on failure.
export const BASE_URL = 'https://deckofcardsapi.com/api/deck';
export const TIMEOUT_MS = 6000;
export const STATIC_IMG = 'https://deckofcardsapi.com/static/img';

export class DeckError extends Error {
  /** @param {'timeout'|'network'|'http'|'api'|'short'} kind */
  constructor(kind, message) {
    super(message);
    this.name = 'DeckError';
    this.kind = kind;
  }
}

const VALUE_TO_RANK = { ACE: 'A', KING: 'K', QUEEN: 'Q', JACK: 'J' };
const SUIT_TO_LETTER = { SPADES: 'S', HEARTS: 'H', DIAMONDS: 'D', CLUBS: 'C' };

let drawCounter = 0;
/** Unique id per drawn card: 6 decks repeat codes, React keys must not. */
export function nextCardId(code) {
  drawCounter += 1;
  return `${code}-${drawCounter}`;
}

/** API card -> { id, code, rank, suit, image } (rules spec §2.2). */
export function normaliseCard(apiCard) {
  const value = String(apiCard.value).toUpperCase();
  const rank = VALUE_TO_RANK[value] ?? value; // '2'..'10' stay as strings
  const suit = SUIT_TO_LETTER[String(apiCard.suit).toUpperCase()];
  const code = apiCard.code ?? `${rank === '10' ? '0' : rank}${suit}`;
  const image = apiCard.images?.svg ?? apiCard.image ?? `${STATIC_IMG}/${code}.svg`;
  return { id: nextCardId(code), code, rank, suit, image };
}

async function getJson(path, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });
  } catch (err) {
    if (controller.signal.aborted) throw new DeckError('timeout', `Timed out after ${timeoutMs} ms`);
    throw new DeckError('network', err?.message ?? 'Network error');
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new DeckError('http', `HTTP ${res.status}`);
  let json;
  try {
    json = await res.json();
  } catch {
    throw new DeckError('api', 'Invalid JSON');
  }
  if (!json || json.success !== true) throw new DeckError('api', json?.error ?? 'success:false');
  return json;
}

export async function newShoe(deckCount = 6, { timeoutMs } = {}) {
  const json = await getJson(`/new/shuffle/?deck_count=${deckCount}`, timeoutMs);
  return { deckId: json.deck_id, remaining: json.remaining };
}

export async function draw(deckId, count, { timeoutMs } = {}) {
  const json = await getJson(`/${encodeURIComponent(deckId)}/draw/?count=${count}`, timeoutMs);
  const cards = Array.isArray(json.cards) ? json.cards : [];
  if (cards.length < count) throw new DeckError('short', `Asked for ${count}, got ${cards.length}`);
  return { cards: cards.map(normaliseCard), remaining: json.remaining };
}

export async function reshuffle(deckId, { timeoutMs } = {}) {
  const json = await getJson(`/${encodeURIComponent(deckId)}/shuffle/`, timeoutMs);
  return { remaining: json.remaining };
}
