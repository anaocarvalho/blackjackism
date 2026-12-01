// Shoe facade: the only api module src/game imports (docs/architecture.md).
// api mode -> on failure create a new API shoe once -> on second failure use the local shoe
// for the rest of the session. draw() never rejects.
import * as deckClient from './deckClient.js';
import { createLocalShoe } from './localShoe.js';

export const INIT_TIMEOUT_MS = 2500; // Kai: start-up waits 2.5 s, then falls back (Ace's ruling)
export const DRAW_TIMEOUT_MS = 6000; // Theo: mid-game draws and reshuffles

export function createShoe({ forceLocal = false, stack = [], client = deckClient, rng } = {}) {
  let mode = forceLocal || stack.length > 0 ? 'local' : 'api';
  let deckId = null;
  let remaining = 0;
  let local = null;

  function ensureLocal() {
    if (!local) local = createLocalShoe({ rng, stack });
    return local;
  }

  function goLocal(err) {
    if (err && typeof console !== 'undefined') console.warn('[shoe] switching to local deck:', err.kind ?? '', err.message);
    mode = 'local';
    const shoe = ensureLocal();
    remaining = shoe.remaining();
  }

  async function freshApiShoe(timeoutMs) {
    const res = await client.newShoe(6, { timeoutMs });
    deckId = res.deckId;
    remaining = res.remaining;
  }

  return {
    mode: () => mode,
    remaining: () => (mode === 'local' ? ensureLocal().remaining() : remaining),

    async init() {
      if (mode === 'local') {
        remaining = ensureLocal().remaining();
        return { mode, remaining, fellBack: false };
      }
      try {
        await freshApiShoe(INIT_TIMEOUT_MS);
        return { mode, remaining, fellBack: false };
      } catch (err) {
        goLocal(err);
        return { mode, remaining, fellBack: true };
      }
    },

    async draw(n) {
      if (mode === 'api') {
        try {
          if (!deckId) await freshApiShoe(DRAW_TIMEOUT_MS);
          const res = await client.draw(deckId, n, { timeoutMs: DRAW_TIMEOUT_MS });
          remaining = res.remaining;
          return { cards: res.cards, mode, remaining, fellBack: false };
        } catch {
          try {
            // One retry: a new shoe (covers expired decks and running out), then draw.
            await freshApiShoe(DRAW_TIMEOUT_MS);
            const res = await client.draw(deckId, n, { timeoutMs: DRAW_TIMEOUT_MS });
            remaining = res.remaining;
            return { cards: res.cards, mode, remaining, fellBack: false };
          } catch (err) {
            goLocal(err);
            const cards = local.draw(n);
            remaining = local.remaining();
            return { cards, mode, remaining, fellBack: true };
          }
        }
      }
      const shoe = ensureLocal();
      const cards = shoe.draw(n);
      remaining = shoe.remaining();
      return { cards, mode, remaining, fellBack: false };
    },

    /** Reshuffle between rounds when remaining <= threshold. Same failure path as draw. */
    async reshuffleIfLow(threshold = 78) {
      const current = this.remaining();
      if (current > threshold) return { mode, remaining: current, shuffled: false, fellBack: false };
      if (mode === 'local') {
        local.reshuffle();
        remaining = local.remaining();
        return { mode, remaining, shuffled: true, fellBack: false };
      }
      try {
        const res = await client.reshuffle(deckId, { timeoutMs: DRAW_TIMEOUT_MS });
        remaining = res.remaining;
        return { mode, remaining, shuffled: true, fellBack: false };
      } catch {
        try {
          await freshApiShoe(DRAW_TIMEOUT_MS);
          return { mode, remaining, shuffled: true, fellBack: false };
        } catch (err) {
          goLocal(err);
          local.reshuffle();
          remaining = local.remaining();
          return { mode, remaining, shuffled: true, fellBack: true };
        }
      }
    },
  };
}
