// In-memory 6-deck shoe with the same card shape as the API (rules spec §7, decision 0003).
import { STATIC_IMG, nextCardId } from './deckClient.js';

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['S', 'H', 'D', 'C'];

let warnedNoCrypto = false;

/** Uniform float in [0, 1) from crypto.getRandomValues (spec §7); Math.random (with a console warning, review F4) only if crypto is missing. */
export function cryptoRng() {
  const c = globalThis.crypto;
  if (c?.getRandomValues) {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return buf[0] / 2 ** 32;
  }
  if (!warnedNoCrypto) {
    warnedNoCrypto = true;
    console.warn('Blackjackism: crypto.getRandomValues is unavailable; shuffling with Math.random instead.');
  }
  return Math.random();
}

export function makeCard(rank, suit) {
  const code = `${rank === '10' ? '0' : rank}${suit}`;
  return { id: nextCardId(code), code, rank, suit, image: `${STATIC_IMG}/${code}.svg` };
}

/** Parses "AS", "KH", "0H" (API ten) or "10H" (Dex's notation). Returns null when invalid. */
export function parseCode(raw) {
  const text = String(raw).trim().toUpperCase();
  const suit = text.slice(-1);
  let rank = text.slice(0, -1);
  if (rank === '0' || rank === 'T') rank = '10';
  if (!RANKS.includes(rank) || !SUITS.includes(suit)) return null;
  return { rank, suit };
}

function fisherYates(items, rng) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function createLocalShoe({ deckCount = 6, rng = cryptoRng, stack = [] } = {}) {
  let cards = [];

  function build() {
    const fresh = [];
    for (let d = 0; d < deckCount; d += 1) {
      for (const suit of SUITS) for (const rank of RANKS) fresh.push({ rank, suit });
    }
    cards = fisherYates(fresh, rng);
  }

  build();
  // Stacked cards are dealt first, in order (test hook ?stack=...). They come on top of a full shoe.
  const stacked = stack.map(parseCode).filter(Boolean);
  cards = [...stacked, ...cards];

  return {
    draw(n) {
      const out = [];
      for (let i = 0; i < n; i += 1) {
        if (cards.length === 0) build(); // never throws: reshuffles itself if exhausted
        const { rank, suit } = cards.shift();
        out.push(makeCard(rank, suit));
      }
      return out;
    },
    reshuffle() {
      build();
    },
    remaining() {
      return cards.length;
    },
  };
}
