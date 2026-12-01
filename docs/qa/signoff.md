# QA sign-off: Blackjackism first draft

**Tester:** Quinn (qa-engineer)   **Date:** 2026-12-01
**Commit tested:** `6ff237c` (main, "WIP round 2"). The working tree also had another agent's uncommitted card-face CSS sizing change in `src/styles/index.css`. It doesn't touch anything tested here.
**Environment:** Node, Vitest 5.1.2, @playwright/test 1.65.2 with the local Chromium (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`), `vite preview` on :4173, `?shoe=local` (no network). Card images are blocked, so the drawn faces show, as expected.

## Verdict
**Not signed off for production.** The rules are correct: all 33 round cases and all 12 function groups pass. Every core round flow works at 390x844 and 1280x800.
Two things are still open:
- The known **dock below the fold at 1280x800** issue.
- **BUG-1**: reduced motion is not respected (success criterion 10).

The build is fine for internal preview and demo. I'll re-test once those two are fixed.

## Commands and results

| Command | Result |
|---|---|
| `npm test` (`vitest run`; includes only `tests/**/*.test.js`, so no e2e specs) | **170 passed, 0 failed** (3 files) |
| `npx vitest run tests/rules/rules.test.js` | **150 passed, 0 failed** |
| `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e` (`playwright test --trace off`, phone 390x844 + desktop 1280x800) | **28 passed, 6 failed** (34 tests) |

`CHROMIUM_PATH` is only needed in this sandbox. Without it, Playwright uses its managed browser.

### Vitest: `tests/rules/rules.test.js` (new)
- T01–T33: each runs through `gameReducer` with a stacked array shoe and a sentinel card. Each test checks the final hands, dealer cards and dealer draw count, the sentinel left in the shoe, outcomes, net and bankroll.
- T03 and T19 ("no actions offered") and T17, T32 and T33 (refused split/double): the test checks that the reducer refuses the action and draws no card.
- U1–U12: every table row is its own test. They include the 11/12-ace and 6/7-ace cases, TypeErrors and payout errors.
- U11 R1–R3 run against `createShoe` and `createLocalShoe`. There is a stub API client for R3.
- Result: all pass. No rules bugs found.

### Playwright: `tests/e2e/round.spec.js` (new). Each test runs in both projects.

| Test | phone | desktop |
|---|---|---|
| bet, deal, hit, stand, result (win +$10) | pass | pass |
| double (T09) | pass | pass |
| split (T11) | pass | pass |
| out of chips, then reset to $1,000 (panel, live text, focus, storage) | pass | pass |
| bankroll persists after a reload ("Welcome back · Bankroll $1,010") | pass | pass |
| known issue: reload mid-round must not refund the bet | pass | pass |
| known issue: dock controls inside the viewport without scrolling | pass | **FAIL** (Deal bottom 868 > 800) |
| keyboard-only round: 1,1, Enter, P, S, D, then Enter (rebet), H, S | pass | pass |
| keyboard-only round via Tab and Enter on focused controls | pass | pass |
| no horizontal scroll: betting, 4-hand split, result | pass | pass |
| no console errors other than failed card image loads (2 rounds) | pass | pass |
| a11y: keyboard focus visible (chip, Hit: 2px outline, `:focus-visible`) | pass | pass |
| a11y: live region announces bet, deal, hit, result | pass | pass |
| a11y: reduced-motion round completes (split aces) | pass | pass |
| BUG-1 aurora static under reduced motion | **FAIL** | **FAIL** |
| BUG-2 delta pill doesn't rise under reduced motion | **FAIL** | **FAIL** |
| BUG-3 header fits $99,999.50 without horizontal scroll | **FAIL** | pass |

## Known issues (from Ace), each pinned by a test
1. **Reload mid-round refunds the bet:** the test failed on the first build I ran (both projects: $1,000 instead of $990). It **passes at 6ff237c** after Riley's change (`docs/decisions/0005-save-bankroll-at-stake.md`). It stays in the suite as a regression test.
2. **Dock below the fold at 1280x800:** **still open.** On first load the Deal button's bottom edge is at 868px in an 800px viewport. Screenshot: `docs/qa/bugs/evidence/known-dock-below-fold-1280.png`.

## Open bugs
| id | severity | owner | one line |
|---|---|---|---|
| BUG-1 | major | Riley | Aurora background keeps drifting under reduced motion (CSS specificity) |
| BUG-2 | minor | Riley | Delta pill still rises 8px under reduced motion (MI-17) |
| BUG-3 | minor | Riley (spec: Lumi §8.5) | Phone header overflows with a large bankroll; wordmark truncated at 360px |

## Exploratory checks that passed (not kept as permanent tests)
- Double-clicking Deal or Hit draws only one card or one deal.
- Hotkeys pressed during the dealer's turn are dropped, not queued.
- With `localStorage` blocked, a full round still plays and there are no page errors.
- A $5 blackjack shows "Blackjack! +$7.50", a $1,007.50 bankroll, and a "+$7.50" delta pill.
- A $2.50 bankroll shows the out-of-chips panel with "You have $2.50 left".
- Mid-round, the Help panel's reset shows "Finish this round first".
- The hole card's face is not in the DOM or the accessibility tree before the reveal ("face-down card").
- No horizontal scroll at 360px in betting or with 4 hands (at a $1,000 bankroll).

## Not covered in this pass (lean priority 3, or out of scope)
- Criterion 5 (API outage with mocked API responses, PM-8 toast). The brief said to always use `?shoe=local`.
- Criterion 8 (contrast) and an axe scan. `@axe-core/playwright` would need Theo's approval.
- `forcedColors` emulation, MI timing and order checks, and a screenshot of every state.
- Criterion 4 names 1440x900. This pass used 1280x800, as the brief asked.

## Notes
- `?stack=` puts the stacked cards on top of a full 312-card shoe, so the shoe pill shows 312 + the stack size (for example 324). This only happens with the test hook. It isn't a player-facing bug.
- `?stack=` and `?shoe=local` ship in production builds. They're harmless for play money, but Theo should confirm this is intended (rules-spec §8: "must not ship as a player-facing feature").
