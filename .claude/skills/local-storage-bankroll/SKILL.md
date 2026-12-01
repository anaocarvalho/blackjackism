---
name: local-storage-bankroll
description: How to save and restore the bankroll and small preferences safely in localStorage. Use when persisting player state.
---

# localStorage bankroll

- Keys: `blackjackism.bankroll`, `blackjackism.onboardingSeen`, `blackjackism.fastPlay`.
- Wrap every read and write in try/catch; storage can be blocked or throw (private mode).
- Validate on read: finite number ≥ 0, else use $1,000.
- Save after each settled round and on reset only (never mid-round).
- Never store anything sensitive; it's play money and preferences only.
