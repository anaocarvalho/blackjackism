# 0005: Save the bankroll when a stake is taken (a reloaded round is forfeited)
**Date:** 2026-12-01  **Status:** accepted (changes the "save after settle and reset only" rule; Theo's rule changed with Ace's approval)

**Context:** The bankroll was saved only when a round settled and on reset. Stakes leave the bankroll when they are placed (deal, double, split), so a reload during `dealing`, `playerTurn` or `dealerTurn` loaded the pre-bet bankroll and gave the stakes back. A player could reload every losing hand and keep every winner (Dex's rules review, finding F1, blocker).

**Decision:**
- `useGame` saves `state.bankroll` from one effect on `[state.phase, state.bankroll]`, whenever the phase isn't `'loading'`.
- That covers `DEAL_START`, `DOUBLE`, `SPLIT`, settlement (including naturals and dealer blackjacks, which settle inside `CARDS_DEALT`) and reset. Saving the loaded value back at `READY` does no harm.
- It never saves during `'loading'`: the first render holds the default $1,000, which would otherwise overwrite the saved bankroll before `READY` loads it.
- Chips in the betting circle are not stakes yet (they leave the bankroll at `DEAL_START`), so a reload while betting keeps them.
- The reset path still calls `saveBankroll` directly as well.

**Alternatives:**
- Keep saving only at settle: leaves the refund exploit open.
- Save the whole round (hands, dealer, shoe) and resume it after a reload: fairer to a player who reloads by accident, but it needs the round state and shoe persisted. That is a scope decision for the user, not a rules fix.

**Consequences:** A round left mid-way by a reload, a closed tab or a crash is **forfeited**: every stake on the table is lost, even a hand that was winning. That is the standard rule for an abandoned hand and matches the rules spec (§3.1, §4.2). The player should be told: Kai to add one line to Help (or the leave/reload copy). The skill `local-storage-bankroll` ("save after each settled round and on reset only") is now out of date and should be updated by Mason.
