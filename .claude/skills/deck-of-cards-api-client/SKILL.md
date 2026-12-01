---
name: deck-of-cards-api-client
description: How to implement the Deck of Cards API client and local fallback shoe. Use when writing or changing src/api.
---

# Deck of Cards API client

Base: `https://deckofcardsapi.com/api/deck` (no key). Implement per `api-resilience-design`.

```js
// deckClient.js
createShoe(decks = 6)   // GET /new/shuffle/?deck_count=6 → { deckId, remaining }
draw(deckId, count)     // GET /<id>/draw/?count=N → { cards, remaining }
reshuffle(deckId)       // GET /<id>/shuffle/ → { remaining }
```

Normalise every card to `{ id, code, rank, suit, image }`:
- `value`: "ACE"→"A", "KING"→"K", "QUEEN"→"Q", "JACK"→"J", else the number string ("10" stays "10").
- `suit`: first letter of "SPADES"/"HEARTS"/"DIAMONDS"/"CLUBS".
- `code` uses "0" for ten (e.g. "0H"); `image` and `images.svg` are on the card.
- `id`: unique per drawn card (code + counter), since 6 decks repeat codes.

Every response: check `res.ok` and `json.success`; 6 s timeout via AbortController.
`localShoe.js`: same interface, 6 decks shuffled with Fisher–Yates + `crypto.getRandomValues`,
image URL `https://deckofcardsapi.com/static/img/<code>.png`.
`shoe.js`: facade choosing API or local, exposing `mode`, `remaining`, `needsShuffle` (≤ 78).
