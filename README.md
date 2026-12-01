# blackjackism

A play-money blackjack proof of concept: React + Vite + Tailwind, cards from the free
[Deck of Cards API](https://deckofcardsapi.com) with an offline local deck as a fallback.
No real money, prizes or purchases.

## Run locally

Needs Node 22.12 or newer.

```bash
npm install      # install dependencies
npm run dev      # start the dev server at http://localhost:5173
npm test         # run the Vitest unit tests (rules and reducer)
npm run build    # build the production site into dist/
npm run preview  # serve dist/ at http://localhost:4173
```

Test hooks (play money, so harmless in production):

- `?shoe=local` uses the local shoe instead of the API.
- `?shoe=local&stack=AS,KH,9D,7C` deals those cards first (player, dealer up, player, dealer hole, then later draws).

Browser tests: `npm run test:e2e` (Playwright; needs `npx playwright install chromium` once).
