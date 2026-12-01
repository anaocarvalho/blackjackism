# Blackjack rules: what the game needs to implement

Standard casino blackjack, written as a checklist for building the game.
Researched 2026-12-01.

## Goal

Beat the dealer by finishing closer to 21 without going over. You play only
against the dealer, not against other players.

## Card values

| Card | Points |
|---|---|
| 2–10 | Face value |
| J, Q, K | 10 |
| Ace | 11, or 1 if 11 would make the hand go over 21 |

A hand with an ace currently counted as 11 is **soft** (e.g. A+6 = soft 17).
Otherwise it's **hard** (e.g. 10+7 = hard 17). Scoring logic: add everything with
aces as 11, then subtract 10 for each ace while the total is over 21.

## Round flow

1. **Bet:** player places a bet before any cards are dealt.
2. **Deal:** player and dealer get two cards each. Order: player, dealer, player,
   dealer. One dealer card is face up (upcard), one face down (hole card).
3. **Check for blackjack:** an ace plus any 10-value card as the first two cards
   is a *blackjack* (a "natural").
   - If the dealer's upcard is an ace or a 10, the dealer peeks at the hole card.
     A dealer blackjack ends the round right away.
   - Player blackjack vs. no dealer blackjack: player wins at 3:2.
   - Both have blackjack: push (bet returned).
4. **Player's turn:** see actions below.
5. **Dealer's turn:** dealer reveals the hole card and follows fixed rules:
   draws on 16 or less, stands on 17 or more. (Choose house rule: stand or hit on soft 17.)
   If every player hand already busted, the dealer doesn't draw.
6. **Settle:** compare totals and pay out.

## Player actions

| Action | What happens | Usual restrictions |
|---|---|---|
| **Hit** | Take one more card | Any time the total is under 21 |
| **Stand** | Keep the hand and end the turn | Any time |
| **Double down** | Double the bet, take exactly one more card, then stand | First two cards only |
| **Split** | Two cards of equal value become two hands, each with its own bet equal to the first | First two cards only; usually up to 3 splits (4 hands) |
| **Insurance** | Side bet up to half the original bet when the dealer shows an ace; pays 2:1 if the dealer has blackjack | Optional; bad odds for the player |
| **Surrender** | Give up the hand and get half the bet back | Optional; many casinos don't offer it |

Split details:
- **Split aces** get one card each and then stand automatically. Usually no re-splitting aces.
- A 21 made on a split hand (e.g. split aces + a king) is just 21, **not** blackjack.
  It pays 1:1.

## Payouts

| Result | Pays | Returned on a $10 bet |
|---|---|---|
| Blackjack | 3:2 | $25 |
| Win | 1:1 | $20 |
| Push (tie) | Bet returned | $10 |
| Lose / bust | Bet lost | $0 |
| Insurance (if offered) | 2:1 | |

Some casinos pay blackjack at 6:5. That's much worse for the player; stick with 3:2.

## Shoe and shuffling

- Casinos commonly use a **6-deck shoe** (312 cards), which matches the API's
  `deck_count=6` recommendation.
- A **cut card** is placed around 70–80% into the shoe. When it's reached, the
  round finishes and the shoe is reshuffled. In code: reshuffle *between rounds*
  once `remaining` drops below ~25% of the shoe (about 78 cards).

## Common house-rule choices (pick before building)

| Rule | Common choice | Effect |
|---|---|---|
| Number of decks | 6 | Standard |
| Dealer on soft 17 | Stands (S17) | Slightly better for the player than H17 |
| Blackjack payout | 3:2 | Standard and fair |
| Double after split | Allowed | Player-friendly |
| Max hands from splits | 4 | Standard |
| Surrender / insurance | Leave out at first | Keeps version 1 simple |

## Basic strategy (possible "hint" feature)

Basic strategy is the mathematically best move for every player total vs. the
dealer upcard. It brings the house edge down to roughly 0.5%. A few rules of thumb:

- Always split aces and 8s. Never split 10s or 5s.
- Double hard 11 against any dealer upcard (except sometimes an ace).
- Stand on hard 12–16 when the dealer shows 2–6; hit when the dealer shows 7 or higher.
- Always stand on hard 17+.
- Hit soft 17 or less (A+6 and below) unless doubling.

A full strategy table can be added later as a "Hint" button.
