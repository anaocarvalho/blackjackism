# BUG-3: Phone header overflows: large bankroll causes horizontal scroll, wordmark truncated
**Severity:** minor   **Owner:** frontend-developer (Riley). The spec is Lumi's style guide §8.5.
**Found in:** 6ff237c (local `vite preview`, `?shoe=local`)

**Steps:**
1. Viewport 390x844 (or 360x740).
2. Set `localStorage['blackjackism:v1'] = '{"bankroll":99999.5}'` and open `/?shoe=local`.
3. Compare `document.documentElement.scrollWidth` with `clientWidth`.

**Expected:** no horizontal scroll at 390px (success criterion 4, "no layout overflow").
Style guide §8.5: the header fits a "$99,999.50" pill at 360px, and the Fast play switch is hidden in the header at ≤ 400px.
**Actual:**
- 390px: scrollWidth 392 > 390. The bankroll pill runs past the header's right edge (pill ends at x=392; the header ends at 374).
- 360px: scrollWidth 383 > 360.
- Even at $1,000 and 360px, the wordmark is cut to "Blackjack…" and the pill touches the header edge.
- The Fast play switch is still shown in the header. None of the §8.5 CSS is in `src/styles/index.css`.

**Note:** §8.5 arrived in this round's commit 6ff237c, so the fix may already be queued for Riley. This report pins the defect with a test.

**Evidence:** `docs/qa/bugs/evidence/BUG-3-header-99999-390.png`, `docs/qa/bugs/evidence/BUG-3-header-1000-360.png`.
The test fails on phone with `Expected: <= 390  Received: 392`.
**Test added:** `tests/e2e/round.spec.js` › `BUG-3 header fits a $99,999.50 bankroll without horizontal scroll`
