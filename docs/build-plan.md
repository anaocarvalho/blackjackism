# Blackjack game: proposed build plan

A proposed approach, based on the [API notes](deck-of-cards-api.md) and the
[rules notes](blackjack-rules.md). Nothing is built yet.

## Recommended stack

Plain **HTML + CSS + JavaScript**, no framework and no build step. The API needs
no key, so the whole game can run in the browser and be hosted for free on
GitHub Pages straight from this repository.

## Suggested file layout

```
index.html        page structure: dealer area, player hands, bet chips, buttons
styles.css        green felt table, cards, chips, phone-friendly layout
js/rules.js       pure scoring/rules: hand totals, soft hands, dealer logic, payouts
js/shoe.js        talks to the Deck of Cards API (create, draw, reshuffle) + offline fallback
js/game.js        game state and turn flow, connects the rules to the page
```

Keeping the rules in their own file without any page or network code means
they can be tested on their own.

## How the game uses the API

| Moment | API call |
|---|---|
| Page loads | `GET /api/deck/new/shuffle/?deck_count=6` and save `deck_id` |
| Deal a round | `GET /api/deck/{id}/draw/?count=4` |
| Hit / double / dealer draws | `GET /api/deck/{id}/draw/?count=1` |
| Split | `GET /api/deck/{id}/draw/?count=2` |
| Shoe below ~78 cards (between rounds) | `GET /api/deck/{id}/shuffle/` |
| Show a card | `<img src="card.image">` |
| Face-down hole card | `https://deckofcardsapi.com/static/img/back.png` |

## Milestones

1. **Proof of life:** a page that creates a 6-deck shoe and shows two drawn card
   images. Confirms the API works from the browser.
2. **Core round:** bet, deal, hit, stand, dealer plays, win/lose/push message.
3. **Bankroll:** start with $1,000, chips ($5/$25/$100/$500), save between visits.
4. **Full actions:** blackjack 3:2, dealer peek, double down, split (up to 4 hands).
5. **Polish:** deal animations, keyboard shortcuts (H/S/D/P), mobile layout,
   "cards left in shoe" indicator.
6. **Extras (optional):** basic-strategy hint button, statistics,
   insurance/surrender, sound effects.

## Open decisions for you

- Dealer stands or hits on soft 17?
- Include insurance and surrender in version 1, or leave them out?
- Starting bankroll and chip sizes?
- Host it on GitHub Pages?
