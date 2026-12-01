---
name: api-mocking
description: How to fake Deck of Cards API responses to force specific hands and failures. Use when a test needs exact cards or an API outage.
---

# API mocking

Playwright: `page.route('https://deckofcardsapi.com/api/deck/**', handler)`.
- `/new/shuffle/` → `{ success: true, deck_id: 'test', shuffled: true, remaining: 312 }`
- `/test/draw/?count=N` → pop N cards from a scripted queue, return `{ success, deck_id, cards, remaining }`
- Card JSON: `{ code: '0H', value: '10', suit: 'HEARTS', image: '...', images: { svg, png } }`
- Outage: `route.abort()` (network) or `{ success: false, error: '...' }` (API error).
- Expired deck: return `{ success: false }` for `/test/draw/` once, then serve a new deck id.
- Route images (`/static/img/**`) to a tiny local PNG to keep tests offline and fast.

Remember deal order: player, dealer up, player, dealer hole. Script queues to match each
`T<n>` case in `docs/rules-test-cases.md`.
Live alternative for manual checks: partial deck `/api/deck/new/shuffle/?cards=AS,KH,...`.
