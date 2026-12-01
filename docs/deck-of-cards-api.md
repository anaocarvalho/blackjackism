# Deck of Cards API: research notes

Source: <https://deckofcardsapi.com> (official docs) and
<https://github.com/crobertsbmw/deckofcards> (source code). Researched 2026-12-01.

## At a glance

| | |
|---|---|
| Cost | Free |
| API key | None. No sign-up, no auth header |
| Base URL | `https://deckofcardsapi.com/api/deck/` |
| Format | JSON over HTTPS, plain `GET` requests (POST also accepted) |
| Card images | Included (PNG and SVG) for every card, plus a card back |
| License | MIT (open source, Python/Django) |
| Self-hosting | Possible with `pip install -r requirements.txt` + `python manage.py runserver`, or Docker |
| Popularity | ~1.4k GitHub stars, ~370 forks. Last code change July 2025 |
| Deck lifetime | A deck is **deleted after two weeks with no activity** |

"How to get access": nothing to do. Open
`https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1` in a browser and
you get a working deck back.

## Endpoints

Replace `<<deck_id>>` with the `deck_id` returned when you create a deck.

### 1. Create and shuffle a deck (the one blackjack needs)

```
GET /api/deck/new/shuffle/?deck_count=6
```

`deck_count` sets how many 52-card decks are combined into one shoe. The docs
note that **blackjack typically uses 6 decks**. Default is 1.

```json
{ "success": true, "deck_id": "3p40paa87x90", "shuffled": true, "remaining": 312 }
```

### 2. Draw cards

```
GET /api/deck/<<deck_id>>/draw/?count=2
```

```json
{
  "success": true,
  "deck_id": "kxozasf3edqu",
  "cards": [
    {
      "code": "6H",
      "image": "https://deckofcardsapi.com/static/img/6H.png",
      "images": {
        "svg": "https://deckofcardsapi.com/static/img/6H.svg",
        "png": "https://deckofcardsapi.com/static/img/6H.png"
      },
      "value": "6",
      "suit": "HEARTS"
    }
  ],
  "remaining": 50
}
```

Tip: use `new` in place of the deck id (`/api/deck/new/draw/?count=2`) to create a
shuffled deck and draw from it in one request.

### 3. Reshuffle an existing deck

```
GET /api/deck/<<deck_id>>/shuffle/
GET /api/deck/<<deck_id>>/shuffle/?remaining=true
```

Without parameters, all drawn cards go back in and the whole shoe is shuffled.
The deck remembers its own `deck_count`. With `remaining=true`, only the cards
still in the main stack are shuffled.

### 4. Brand new, unshuffled deck

```
GET /api/deck/new/
GET /api/deck/new/?jokers_enabled=true   # adds two jokers
```

Order: A–K of spades, then diamonds, clubs, hearts.

### 5. Partial deck

```
GET /api/deck/new/shuffle/?cards=AS,2S,KS,AD,2D,KD
```

Good for **testing specific situations** (e.g. forcing blackjacks or pairs to split).

### 6. Piles (named card groups)

```
GET /api/deck/<<deck_id>>/pile/<<pile_name>>/add/?cards=AS,2S
GET /api/deck/<<deck_id>>/pile/<<pile_name>>/shuffle/
GET /api/deck/<<deck_id>>/pile/<<pile_name>>/list/
GET /api/deck/<<deck_id>>/pile/<<pile_name>>/draw/?count=2   # also /bottom/ and /random/
```

Piles are made on first use and could hold a player's hand or a discard pile.
**Important: the docs say piles do not work with multiple decks.** A 6-deck
blackjack shoe therefore can't use piles, and hands have to be tracked in our own code.

### 7. Return cards to the deck

```
GET /api/deck/<<deck_id>>/return/
GET /api/deck/<<deck_id>>/return/?cards=AS,2S
GET /api/deck/<<deck_id>>/pile/<<pile_name>>/return/
```

### 8. Card back image

```
https://deckofcardsapi.com/static/img/back.png
```

## Card data format: gotchas

| Field | Values | Note |
|---|---|---|
| `code` | `AS`, `0H`, `KD`… | Two characters: value + suit. **Ten is `0`**, not `10` |
| `value` | `ACE`, `2`–`10`, `JACK`, `QUEEN`, `KING` | Face cards and aces are words; numbers are strings |
| `suit` | `SPADES`, `HEARTS`, `DIAMONDS`, `CLUBS` | First letter matches the code's suit letter |
| `image` | PNG URL | Same as `images.png` |
| `images.svg` | SVG URL | Scales cleanly on any screen |

For blackjack scoring, map `value` to points: `ACE` → 1 or 11,
`JACK`/`QUEEN`/`KING`/`10` → 10, everything else → its number.

## Things to plan for

1. **Each draw is a network round-trip.** Deal the opening four cards with one
   `draw/?count=4` call, then hand them out in order (player, dealer, player, dealer).
2. **Decks expire after two weeks of inactivity.** If a saved `deck_id` returns an
   error, create a new deck instead of crashing.
3. **The API can be down or slow.** There's no published SLA or rate limit. Use a
   request timeout and consider a fallback (a local shuffled shoe in JavaScript)
   so the game still works offline.
4. **Check `success` in every response.** Errors come back as
   `"success": false` with an `error` message.
5. **Calling from a browser (CORS):** the API is widely used straight from
   front-end JavaScript in tutorials. I could not confirm the CORS headers from
   this research environment (its network blocks the host), so the first build
   step should be a one-line `fetch` test in the browser console.
6. **No card-counting protection.** `remaining` is returned on every call, which
   is handy for a "cards left in shoe" display and for deciding when to reshuffle.
