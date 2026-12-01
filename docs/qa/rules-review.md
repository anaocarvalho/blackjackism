# Rules review: first draft (Riley's code on `main`)

Reviewer: Dex (`blackjack-expert`). Date: 2026-12-01. Commit reviewed: `544a88f`.
Measured against [`docs/rules-spec.md`](../rules-spec.md) and
[`docs/rules-test-cases.md`](../rules-test-cases.md).

Cards speak: the rules engine and the round flow are correct. There is one money bug, and it
is the one Ace already found. Everything else below is minor hardening.

## How it was checked

- `npm test`: 2 files, 17 tests, all pass (Riley's smoke tests).
- A throwaway script ran **every unit case U1–U12** against `src/rules/index.js`. 0 failures.
  It also checked that no inputs are mutated and that `src/rules/` has no React, `fetch`, `Date` or `Math.random`.
- A throwaway script drove **every round case T01–T33** through `gameReducer` with the exact
  stacked shoe and sentinel, plus a dealer loop that copies `useGame.js:265-274`. All 33 passed
  on net, outcome per hand, hand order, dealer draw count and sentinel left in the shoe.
- Shoe threshold run on `createShoe({ forceLocal: true })`: at 79 left there is no reshuffle; at 78 it reshuffles, and remaining is back to 312.
- No test files were written (Quinn owns those). The scripts are in the scratchpad only.

## Findings

| # | Severity | Where | Spec says | Code does | Fix |
|---|---|---|---|---|---|
| F1 | **blocker** | `src/game/useGame.js:117-122` | §3.1 and §4.2: a stake leaves the bankroll when placed (deal, double, split) and stays gone until settlement returns it | Saves only when the phase becomes `settled`. Reloading during `dealing`, `playerTurn` or `dealerTurn` loads the pre-bet bankroll, so the stakes come back. A player can reload every losing hand and keep every winner | Ace's ruling, with the conditions in "Money rules check" below: save whenever `state.bankroll` changes, but never while `phase === 'loading'` |
| F2 | minor | `src/game/gameReducer.js:219-225` | §3.6: dealer draws only while `dealerShouldHit` is true | `DEALER_DRAW` and `SETTLE` don't check S17. Only the hook's loop (`useGame.js:265`) enforces it, so a stray dispatch could make the dealer hit a 17 or settle on a 12 | In `DEALER_DRAW`, return `state` unchanged when `!dealerShouldHit(state.dealer.cards)`. In `SETTLE`, return it unchanged when `dealerShouldHit(...)` is true |
| F3 | minor | `src/game/gameReducer.js:118` | §3.1 and §5: a bet is valid only when `isValidBet(bet, bankroll)` (a whole number of dollars, at least $5, at most the bankroll) | Checks min and max by hand and skips the whole-dollar check. Chips are whole dollars, so this can't happen today | Use `isValidBet(state.bet, state.bankroll)` so the rule lives in one place |
| F4 | minor | `src/api/localShoe.js:114-122` | §7: Fisher–Yates over `crypto.getRandomValues` | Correct when crypto exists, and every supported browser and Node 22 has it. If it doesn't, the code silently falls back to `Math.random` | Optional: drop the fallback, or `console.warn` when it is used. The 32-bit float method's bias (about 7e-8 at n = 312) doesn't matter |

## Areas that are correct

- **Scoring** (`score.js`, `cards.js`): matches §2.4 exactly, including 11 and 12 aces, a bust hand always hard, and a `TypeError` on bad ranks. `handLabel` matches §2.5.
- **Dealer S17 and peek** (`dealer.js`): stands on every 17, soft or hard. Peeks on A, 10, J, Q and K only.
- **Action gates** (`actions.js`): `canHit`, `canSplit` (by point value, 4-hand cap, no re-split of aces, funds) and `canDouble` (2 cards, below 21, no split aces, funds, DAS) all match §5.
- **Outcome order and payouts** (`payout.js`): match the §4.1 decision table and the §4.2 multipliers. 3:2 on $5 returns $12.50. An unknown outcome throws. `RULES` deep-equals the spec.
- **Dealing order** (`useGame.js:313,321`, `gameReducer.js:136`): player, dealer up, player, hole.
- **Peek and naturals** (`gameReducer.js:147-148`): a dealer natural settles before any action is offered (T03, T19). A player natural against any upcard settles 3:2 with no dealer draw (T01, T20, T31). Both naturals push.
- **Split order** (`gameReducer.js:202-216`): the hand keeps its first card, and the new hand goes in at *i + 1*. The first drawn card goes left and the second goes right. Re-splits keep the order (T17's final layout matches). Split aces stand at once, and an ace drawn to a split ace is not re-splittable (T24).
- **Auto-stand** (`gameReducer.js:52-54`): at 21 or more, after a double, and on split aces. A split 21 is not a blackjack (T12, T25).
- **Dealer skipped when all hands bust** (`gameReducer.js:79`): the hole card is revealed and the dealer draws nothing (T07, T18, T23). If one live split hand remains, the dealer plays (T30).
- **Bankroll in the reducer**: the stake is taken at `DEAL_START`, `DOUBLE` and `SPLIT`. Settlement adds back the per-hand `payout`. `roundStake` and `roundReturned` give the right net (T22 +$30). `formatMoney` shows $7.50 and $20.
- **Reshuffle** (`useGame.js:303-308`, `shoe.js:81-83`): checked only in `runDeal`, before the 4-card draw, so never mid-round. Both checks use ≤ 78. API mode calls `/shuffle/` (back to 312). A failed call means a new shoe, then the local shoe. An empty local shoe rebuilds itself mid-draw (§7).
- **Storage** (`storage.js`): it loads safely and falls back to $1,000. The only problem is when the hook calls `saveBankroll` (F1).

## Money rules check: Ace's ruling on reload

Ace's ruling is to save the bankroll when a bet is placed, doubled or split, and at settle. It
**matches** my money rules, with these conditions:

1. **"Placed" means the deal (`DEAL_START`), not chip taps.** Chips in the betting circle are
   not taken from `state.bankroll` until `DEAL_START` (`gameReducer.js:122`), and the bet itself
   isn't stored. A save on `ADD_CHIP` would lose those chips on reload.
2. **Double and split must save too.** Each one takes another stake (`gameReducer.js:183,213`).
3. **Never save in `phase === 'loading'`.** The first render holds the default $1,000. If a
   "save on every bankroll change" effect isn't guarded, it overwrites the saved bankroll
   before `READY` loads it.
4. **Keep the existing saves** at settle (this already covers naturals and dealer blackjacks,
   because `CARDS_DEALT` settles in one reducer step) and at reset (`useGame.js:468`).
5. **What follows from this:** a round left mid-way is **forfeit**. Every stake on the table is
   lost, even a hand that was winning. That is the standard rule for an abandoned hand and it
   is consistent with the spec. The player should be told, though (Kai: one line in Help, or
   a note in the leave/reload copy). If the user would rather resume an interrupted round,
   that needs the round state and the shoe saved as well. That is a scope decision for the
   user, not a rules fix.

The simplest correct implementation is one effect on `[state.phase, state.bankroll]` that calls
`saveBankroll(state.bankroll)` whenever the phase isn't `'loading'`. The bankroll only changes
at READY (saving the loaded value back does no harm), DEAL_START, DOUBLE, SPLIT, settle and
reset.

## Note (not a finding)

`?stack=` and `?shoe=local` work in production (`useGame.js:47-58`). Spec §8 says a stacked
shoe must not be a player-facing feature. These are hidden URL parameters with no UI, and
Theo's decision 0003 accepts them for play money. I accept that as within the spec.
