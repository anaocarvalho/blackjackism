# Blackjackism rules spec

Owner: Dex (`blackjack-expert`). Status: **locked for the first draft**. These are the
default house rules, unchanged by the user. Changing any rule needs the user's approval
through Ace.

Test cases that prove this spec: [`rules-test-cases.md`](rules-test-cases.md).

---

## 1. House rules

| Rule | Value |
|---|---|
| Decks | 6 (312 cards), from the Deck of Cards API with `deck_count=6` |
| Dealer on soft 17 | **Stands** (S17). Dealer hits 16 or less, hard or soft. Stands on 17 or more, hard or soft |
| Blackjack payout | 3:2 |
| Dealer peek | Yes, when the upcard is an ace or a 10-value card (10, J, Q, K). A dealer blackjack ends the round before the player acts |
| Double down | On any first two cards of a hand, including after a split (DAS). Costs exactly the hand's bet; no "double for less". The hand gets exactly one card, then stands |
| Split | Two cards of equal **point value** (so K+10 and J+Q count). Re-splitting allowed up to **4 hands** in total |
| Split aces | One card each, then both hands stand automatically. No re-splitting aces, no hitting, no doubling |
| 21 after a split | Counts as 21, **not** blackjack. Pays 1:1 |
| Insurance | Not offered in v1 |
| Surrender | Not offered in v1 |
| Minimum bet | $5 |
| Maximum bet | The bankroll (money not on the table) |
| Starting bankroll | $1,000 play money |
| Reshuffle | Between rounds, once `remaining` ≤ 78 cards (75% of the shoe dealt). Never mid-round |

---

## 2. Cards and scoring

### 2.1 Card shape (rules layer)

```js
{ rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K',
  suit: 'S' | 'H' | 'D' | 'C' }
```

Suits never affect any rule. Any other `rank` is invalid: rules functions throw a `TypeError`.

### 2.2 Mapping from the Deck of Cards API

The adapter that does this belongs in `src/api/` (network side), not `src/rules/`.

| API `value` | rank | API `suit` | suit |
|---|---|---|---|
| `ACE` | `A` | `SPADES` | `S` |
| `2` … `9` | same string | `HEARTS` | `H` |
| `10` | `10` | `DIAMONDS` | `D` |
| `JACK` / `QUEEN` / `KING` | `J` / `Q` / `K` | `CLUBS` | `C` |

Gotcha: the API's `code` uses `0` for ten (`0H`). Map from `value`, or map code `0` to `10`.

### 2.3 Points

2–10 score their number. J, Q and K score 10. A scores 11 or 1.

### 2.4 Hand total algorithm (exact)

1. Add all cards with every ace as 11. Count the aces as `aces11`.
2. While `total > 21` and `aces11 > 0`: `total -= 10`, `aces11 -= 1`.
3. `soft = aces11 > 0`.

Consequences, all required:
- A bust hand is always `soft: false` (step 2 would already have cut the ace down to 1).
- An empty hand is `{ total: 0, soft: false }`.
- At most one ace can ever count as 11.

### 2.5 Hand classes

| Term | Exact definition |
|---|---|
| **Blackjack** (natural) | Exactly 2 cards, total 21 (an ace plus a 10-value card), and the hand did **not** come from a split |
| **Bust** | total > 21 |
| **Soft** | `soft === true` from 2.4 |
| **Pair** (splittable) | Exactly 2 cards with equal points. A only pairs with A |

Display label (for Kai and Riley): "Blackjack" for a natural; "Bust" over 21; "soft N"
while soft and N ≤ 21; otherwise just the number.

---

## 3. Round flow

1. **Bet.** Valid when it's a whole number of dollars, ≥ $5, and ≤ bankroll. The bet leaves
   the bankroll when placed.
2. **Deal 4 cards** from the shoe in this order: player, dealer upcard, player, dealer hole card.
3. **Peek.** If the dealer upcard is A or 10-value, check the hole card.
   - Dealer has blackjack: reveal the hole card and settle at once (player blackjack pushes,
     anything else loses its bet). The player is offered **no** actions. Go to step 7.
   - No dealer blackjack: continue. Nothing is revealed.
4. **Player natural.** If the player has blackjack (and the dealer doesn't, per step 3, or the
   upcard is 2–9), the round ends now: reveal the hole card, the dealer **does not draw**, and
   the player is paid 3:2. Go to step 7.
5. **Player hands**, played one at a time from left to right. On the active hand:
   - **Hit**: allowed while total < 21, the hand isn't doubled, and it isn't a split-ace hand.
   - **Stand**: always allowed on the active hand.
   - **Double**: see `canDouble` (§5). Take the bet again from the bankroll, draw one card, stand.
   - **Split**: see `canSplit` (§5). Take the bet again from the bankroll. Exact mechanics:
     1. The active hand at position *i* keeps its **first** card. Its **second** card starts a
        new hand inserted at position *i + 1* (directly to its right, before any hands already
        there).
     2. Draw 2 cards: the first goes to hand *i*, the second to hand *i + 1*.
     3. Both hands are marked `fromSplit`. If the split card was an ace, both are also marked
        `fromSplitAces` and both stand at once (whatever they drew, even another ace).
     4. Play continues on hand *i*.
   - **Auto-stand**: a hand stands automatically when its total reaches 21 (no hit/double
     offered at 21), when it busts, after a double's card, and for split aces.
6. **Dealer.** Reveal the hole card. If **every** player hand is bust, the dealer does not
   draw. Otherwise draw one card at a time while `dealerShouldHit` is true.
7. **Settle** each hand on its own against the dealer's final cards with `outcome` and `payout`.
   Add the returned amounts to the bankroll.
8. **Shoe check.** If `needsReshuffle(remaining)`, reshuffle before the next deal (§7).

---

## 4. Outcomes and payouts

### 4.1 `outcome` decision order (first match wins)

| # | Condition | Result |
|---|---|---|
| 1 | Player total > 21 | `'bust'` (even if the dealer busts too) |
| 2 | Player blackjack **and** dealer blackjack | `'push'` |
| 3 | Player blackjack | `'blackjack'` |
| 4 | Dealer blackjack | `'lose'` (beats any non-natural 21, including split 21 and 3+ card 21) |
| 5 | Dealer total > 21 | `'win'` |
| 6 | Player total > dealer total | `'win'` |
| 7 | Player total = dealer total | `'push'` (soft and hard of the same total tie) |
| 8 | Otherwise | `'lose'` |

"Dealer blackjack" = the dealer's first two cards are a natural. The dealer never splits.

### 4.2 `payout` (amount **returned** to the bankroll for one hand)

`bet` = the hand's total stake, so already doubled if the hand was doubled.

| Outcome | Returned | Net |
|---|---|---|
| `'blackjack'` | bet × 2.5 | +1.5 × bet |
| `'win'` | bet × 2 | +bet |
| `'push'` | bet × 1 | 0 |
| `'lose'` / `'bust'` | 0 | −bet |

- Net for a round = sum of returned − sum of all stakes taken (initial + splits + doubles).
- Money is in dollars as JS numbers. Bets are whole dollars, so every amount is a multiple of
  $0.50 and exact in floating point. Keep cents. Show 2 decimals only when there are cents
  ($7.50, not $7.5; $20, not $20.00).
- A dealer blackjack (found by the peek) can only cost the original bet: no doubles or splits
  can have happened.

---

## 5. Function contract (`src/rules/`)

Plain JavaScript ES modules. No React, no `fetch`, no `Date`/`Math.random`. Pure functions:
same input gives the same output, and inputs are never mutated. `hand` in every signature
below is an **array of cards** (`Card[]`), not an object.

| Export | Signature | Returns / exact behaviour |
|---|---|---|
| `handTotal` | `handTotal(cards)` | `{ total: number, soft: boolean }` per §2.4 |
| `isBlackjack` | `isBlackjack(cards, { fromSplit = false } = {})` | `true` iff `cards.length === 2`, total 21, and `!fromSplit` |
| `isBust` | `isBust(cards)` | `handTotal(cards).total > 21` |
| `dealerShouldHit` | `dealerShouldHit(dealerCards)` | `handTotal(dealerCards).total < 17` (S17: soft 17 → `false`) |
| `dealerPeeks` | `dealerPeeks(upcard)` | `true` iff upcard rank is `A`, `10`, `J`, `Q` or `K` |
| `canHit` | `canHit(hand, { doubled = false, fromSplitAces = false } = {})` | `total < 21 && !doubled && !fromSplitAces` |
| `canSplit` | `canSplit(hand, handsCount, { bankroll = Infinity, bet = 0, fromSplitAces = false } = {})` | `true` iff `hand.length === 2`, both cards score the same points (A only with A), `handsCount < 4`, `!fromSplitAces`, and `bankroll >= bet` |
| `canDouble` | `canDouble(hand, bankroll, bet, { fromSplitAces = false } = {})` | `true` iff `hand.length === 2`, `handTotal(hand).total < 21`, `!fromSplitAces`, and `bankroll >= bet` |
| `outcome` | `outcome(hand, dealerCards, { fromSplit = false } = {})` | One of `'blackjack' \| 'win' \| 'push' \| 'lose' \| 'bust'` per §4.1 |
| `payout` | `payout(outcome, bet)` | Amount returned per §4.2. Unknown outcome string → throws `Error` |
| `isValidBet` | `isValidBet(bet, bankroll)` | `Number.isInteger(bet) && bet >= 5 && bet <= bankroll` |
| `needsReshuffle` | `needsReshuffle(remaining)` | `remaining <= 78` |
| `RULES` | constant object | `{ decks: 6, shoeSize: 312, minBet: 5, startingBankroll: 1000, maxHands: 4, reshuffleAt: 78, blackjackPayout: 1.5, dealerHitsSoft17: false }` |

Argument meanings:
- `handsCount`: the number of player hands in the round right now (1 before any split).
- `bankroll`: money **not** on the table (all current stakes already taken out).
- `bet`: the stake of the hand being split or doubled (the original per-hand bet).
- `canSplit` and `canDouble` called without the funds arguments: `canSplit` skips the funds
  check (defaults pass). `canDouble` always needs `bet`.
- The game layer (not `src/rules/`) tracks `fromSplit`, `fromSplitAces` and `doubled` per hand
  and passes them in.

Why `canDouble` returns `false` at 21: a 2-card 21 is either a natural (the round already
ended) or a split 21, which auto-stands. This follows "auto-stand at 21". It doesn't change
"double on any first two cards", because no 21 hand is ever still in play.

Riley may add private helpers (for example `cardPoints`). The exports above are required, and
Quinn's tests import them by these names.

---

## 6. Edge cases (exact rulings)

| Situation | Ruling |
|---|---|
| Player 21 on 3+ cards vs dealer natural | Can't happen in play (peek). `outcome` returns `'lose'` |
| Player natural vs dealer 21 on 3+ cards | `'blackjack'`. In play the dealer never draws against a lone natural |
| Player busts, dealer busts later | Player hand loses (`'bust'`) |
| Split hand busts, another split hand still live | Dealer plays out normally |
| Every split hand busts | Dealer reveals, doesn't draw |
| Split aces, one receives another ace | Hand is A,A = soft 12 and stands. No re-split |
| Split 10s, one receives an ace | 21, not blackjack. Auto-stands. Pays 1:1, pushes a dealer 21 |
| Re-split pair when 4 hands already exist | Refused (`canSplit` → `false`). The hand plays on normally |
| Double or split with bankroll < bet | Refused. No "double for less" |
| Player natural, dealer upcard 2–9 | Paid 3:2 straight away; dealer reveals, doesn't draw |
| Player natural, dealer upcard A/10, no dealer natural | Peek first, then paid 3:2; dealer doesn't draw |
| Dealer A,A | Soft 12, not blackjack. Hits |
| Bankroll below $5 between rounds | No valid bet. The reset or game-over screen is Sloane and Kai's call; the rules layer only reports `isValidBet` = `false` |

---

## 7. Shoe and reshuffle

- New shoe: `GET /api/deck/new/shuffle/?deck_count=6` (312 cards).
- After each round settles, read `remaining` from the last API response. If
  `needsReshuffle(remaining)` (≤ 78), reshuffle **before** the next deal with
  `GET /api/deck/<deck_id>/shuffle/` (returns all drawn cards and shuffles 312).
- Never reshuffle mid-round, even when a draw takes `remaining` to 78 or below.
- If the deck has expired or calls fail, create a new shoe. This counts as a reshuffle.
- Offline fallback: a local 6-deck shoe shuffled with Fisher–Yates over
  `crypto.getRandomValues`, with the same 78-card rule.
- Shoe exhausted mid-round (practically impossible with 78 cards in reserve): create a new
  shoe and keep dealing. Cards already on the table stay where they are.
- Show "Shuffling the shoe" when it happens (Kai specifies the moment).

---

## 8. Testing note for Quinn and Theo

`GET /api/deck/new/shuffle/?cards=...` **shuffles** the partial deck, so it can't force a deal
order. Every case in `rules-test-cases.md` must run against a **stacked shoe**: an array
dealt from the front in exactly the order listed. Vitest uses a plain array. Browser
(Playwright) tests need a test-only way to inject a stacked shoe into the game. Theo decides
how; it must not ship as a player-facing feature.
