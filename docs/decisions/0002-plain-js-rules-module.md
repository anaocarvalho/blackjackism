# 0002: Blackjack rules are a plain-JS module
**Date:** 2026-12-01  **Status:** accepted

**Context:** Scoring, dealer play and payouts are the part most likely to be wrong and the easiest to test. If they are mixed into React components or network code they can only be tested through a browser.

**Decision:** All rules live in `src/rules/` as pure functions on plain data (the normalised card `{ code, rank, suit, image }`). The folder imports nothing: no React, no fetch, no DOM, no timers, no `Math.random`. The game reducer (`src/game/`) calls these functions; components may call them read-only (e.g. to show a total). Dex's rules spec is the source of truth for behaviour; Vitest tests in `tests/rules/` run in Node.

Layer rules:

| Layer | May import | Must not |
|---|---|---|
| `src/rules/` | nothing | React, fetch, DOM, timers, randomness |
| `src/api/` | nothing from the app | React, DOM, rules |
| `src/game/` | rules, api | DOM, styling |
| `src/components/` | `useGame`, rules (read-only) | fetch, `src/api/` |

**Alternatives:**
- Rules inside the reducer: fewer files, but harder to test each rule alone.
- Rules inside components: untestable without a browser; rejected.

**Consequences:** Rules tests are fast and need no browser. The reducer stays thin. Any change of house rule (e.g. H17) touches one file.
