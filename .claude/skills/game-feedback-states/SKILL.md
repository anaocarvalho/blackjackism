---
name: game-feedback-states
description: Defines what the player sees and feels in every game state and outcome. Use when designing or reviewing state feedback.
---

# Game feedback states

Write a table in `docs/design/micro-interactions.md` (section "States"): state → message text →
enabled controls → visual emphasis → announcement for screen readers.

| State | Message | Enabled |
|---|---|---|
| Betting, no bet | "Tap chips to place a bet" | chips |
| Betting, bet placed | "Bet $25 · Deal when ready" | chips, clear, deal |
| Dealing | — | none |
| Player turn | "Your move: 15" (or "Hand 2 of 3: 18") | valid actions only |
| Dealer turn | "Dealer plays…" | none |
| Blackjack | "Blackjack! +$37.50" | rebet/deal |
| Win / Push / Lose / Bust | "+$25" / "Push, bet returned" / "Dealer wins" / "Bust" | rebet/deal |
| Split results | per-hand labels + net total | rebet/deal |
| Out of chips | "Out of chips" + Reset | reset |
| Shuffling | "Shuffling the shoe…" | none (brief) |

Losses are calm and fast; wins feel good but don't oversell.
