# 0003: Deck of Cards API, with a local shoe as fallback
**Date:** 2026-12-01  **Status:** accepted

**Context:** The brief says cards come from deckofcardsapi.com (free, no key). The API has no SLA, decks expire after two weeks idle, CORS from the browser is not yet confirmed, and our build/test container cannot reach it at all. The game must never get stuck because of the network.

**Decision:**
- `src/api/deckClient.js` talks to `https://deckofcardsapi.com/api/deck` with a **6 s timeout** (AbortController) and treats non-2xx or `success: false` as failure.
- `src/api/localShoe.js` is an in-memory 6-deck shoe with the same card shape.
- `src/api/shoe.js` is the only thing the game uses. It starts in `api` mode; on a failed draw/shuffle it creates a new API shoe **once**; if that fails it switches to `local` mode **for the rest of the session**. Its `draw` never rejects.
- A 6-deck shoe; reshuffle between rounds when fewer than 78 cards remain.
- Opening deal is one `draw?count=4` call; split draws 2; hit/double/dealer draw 1.
- The `deck_id` is not persisted; each page load gets a fresh shoe.
- Test hooks: `?shoe=local` forces local mode; `?stack=AS,KH,...` puts those cards on top of the local shoe (for Playwright and manual testing). Play money only, so these are harmless in production.
- Card images use the API's `images.svg` URL; if an image fails, the `Card` component draws a CSS face.

**Alternatives:**
- Local shoe only: simplest and fully reliable, but ignores the brief.
- Netlify Function proxy from day one: adds server code before we know CORS is a problem. Kept as a plan B; only `BASE_URL` in `deckClient.js` would change.
- Retrying with backoff: risks retry storms and slow play; one retry then fallback is enough.

**Consequences:** The game always plays. Tests and the container use the local shoe. If the API is down the player sees one gentle toast and keeps playing.
