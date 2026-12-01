# Blackjack game: proposed build plan

A proposed approach, based on the [API notes](deck-of-cards-api.md), the
[rules notes](blackjack-rules.md) and the [agent roster](agents/README.md).
Nothing is built yet.

## Recommended stack

**Updated:** the first version of this plan used plain HTML/JS with no build
step. The UI and UX agents use **React Bits** and **21st.dev**, which are both
React component libraries, so the stack is now:

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS with glassmorphism design tokens |
| Components | React Bits and 21st.dev (copied into the repo with their CLIs) |
| Rules | Plain JavaScript, no React, so it can be tested alone |
| Tests | Vitest (rules), Playwright (browser) |
| Hosting | **Netlify only**: build `npm run build`, publish `dist` |

The Deck of Cards API needs no key, so everything runs in the browser.
No server is needed unless browsers block direct API calls (CORS). In that case
a small Netlify Function can relay the calls.

## Suggested file layout

```
index.html
netlify.toml              Netlify build + headers
src/
  main.jsx                app entry
  App.jsx                 table layout
  rules/                  pure blackjack rules (scoring, dealer, payouts)
  api/                    Deck of Cards client + offline fallback shoe
  game/                   round state (reducer / state machine)
  components/             table, hands, cards, chips, action bar, banners
  components/ui/          React Bits / 21st.dev components, restyled to tokens
  styles/                 Tailwind config + glass tokens
tests/                    rules unit tests, Playwright browser tests
docs/                     research, agents, specs, decisions
```

## How the game uses the API

| Moment | API call |
|---|---|
| Page loads | `GET /api/deck/new/shuffle/?deck_count=6` and save `deck_id` |
| Deal a round | `GET /api/deck/{id}/draw/?count=4` |
| Hit / double / dealer draws | `GET /api/deck/{id}/draw/?count=1` |
| Split | `GET /api/deck/{id}/draw/?count=2` |
| Shoe below ~78 cards (between rounds) | `GET /api/deck/{id}/shuffle/` |
| Show a card | `<img src={card.image}>` (or `images.svg`) |
| Face-down hole card | `https://deckofcardsapi.com/static/img/back.png` (or a glass-styled custom back) |

## Milestones

1. **Proof of life:** Vite app on a Netlify preview that creates a 6-deck shoe
   and shows two drawn cards. Confirms the API works from the browser.
2. **Core round:** bet, deal, hit, stand, dealer plays, win/lose/push.
3. **Bankroll:** start with $1,000, chips ($5/$25/$100/$500), saved between visits.
4. **Full actions:** blackjack 3:2, dealer peek, double down, split (up to 4 hands).
5. **Glass UI:** design tokens, glass table, cards, chips and controls (UI agent).
6. **Micro-interactions:** deal, flip, chip, win/bust feedback, reduced-motion mode (UX agent).
7. **Ship:** QA sign-off, production deploy on Netlify, smoke test.
8. **Extras (optional):** basic-strategy hints, stats, insurance/surrender, sound.

## Open decisions for you

- Dealer stands or hits on soft 17? (Roster assumes **stands**.)
- Include insurance and surrender in version 1? (Roster assumes **no**.)
- Starting bankroll and chip sizes? (Roster assumes **$1,000; $5/$25/$100/$500**.)
- Free React Bits / 21st.dev components only, or are paid "Pro" ones allowed?
