---
name: game-state-design
description: The round state machine and data shape for the blackjack game. Use when designing or changing how a round flows through the code.
---

# Game state design

Phases: `loading → betting → dealing → playerTurn → dealerTurn → settled → betting`.

State shape:
```js
{
  phase, bankroll, bet,                     // numbers in dollars
  hands: [{ cards, bet, doubled, fromSplit, splitAces, done, result }],
  activeHand,                               // index
  dealer: { cards, holeHidden },
  shoe: { mode: 'api' | 'local', remaining },
  message, busy                             // busy = waiting on a draw/animation
}
```

Actions (reducer): `ADD_CHIP`, `CLEAR_BET`, `DEAL_START`, `CARDS_DEALT`, `HIT`, `STAND`,
`DOUBLE`, `SPLIT`, `DEALER_DRAW`, `SETTLE`, `RESET_BANKROLL`, `SHOE_UPDATED`.

Rules:
- The reducer is pure. Card draws are async and live in `useGame`, which dispatches results.
- Valid actions are derived from state (`canHit`, `canDouble`, `canSplit`) using `src/rules/`.
- `busy` disables input during draws and key animations; never let a double click draw twice.
- Bankroll persists after `SETTLE` and `RESET_BANKROLL` only.
