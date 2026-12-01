---
name: api-resilience-design
description: How the app handles Deck of Cards API slowness, errors, expired decks and outages. Use when designing or reviewing the API client.
---

# API resilience design

- **Timeout:** 6 s per request (AbortController).
- **Success check:** treat `success: false` or non-2xx as failure.
- **Expired deck:** if a draw or shuffle fails for an existing `deck_id`, create a new shoe once.
- **Fallback:** if creating a shoe fails, switch to the local 6-deck shoe for the session.
  Tell the player once with a gentle toast; never block play.
- **Batching:** deal the opening four cards in one `draw/?count=4` call.
- **No retries storms:** at most one retry per action, then fall back.
- **Images:** card images come from deckofcardsapi.com; if an image fails, render a CSS card face.
- **CORS:** expected to work from the browser; if it doesn't, Nova adds a Netlify Function proxy
  and only `src/api/deckClient.js`'s base URL changes.
