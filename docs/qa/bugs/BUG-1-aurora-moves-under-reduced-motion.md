# BUG-1: Aurora background keeps drifting under reduced motion
**Severity:** major (fails success criterion 10)   **Owner:** frontend-developer (Riley)
**Found in:** 6ff237c (local `vite preview`, `?shoe=local`)

**Steps:**
1. Turn on reduced motion (Playwright: `page.emulateMedia({ reducedMotion: 'reduce' })`).
2. Open `/?shoe=local`.
3. Read `getComputedStyle(span).animationName` for each `.aurora span`, or list `document.getAnimations()`.

**Expected:** the spans stay static. Style guide §4: "With reduced motion, keep the spans static."
Success criterion 10: "no flips, slides or bounces play".
**Actual:** `bj-drift-1` (40 s), `bj-drift-2` (52 s) and `bj-drift-3` (64 s) keep running. They translate and rotate the background.

**Cause (for Riley):** `src/styles/index.css:58-60` set the animation on `.aurora span:nth-child(n)` (specificity 0,2,1).
The reduce rule on line 70 is `.aurora span { animation: none; }` (0,1,1), so it loses. The phone override on lines 65-68 has the same specificity problem.

**Evidence:** `BUG-1 aurora background is static under reduced motion` fails on both projects:
`Expected: "none"  Received: "bj-drift-1"`.
**Test added:** `tests/e2e/round.spec.js` › `BUG-1 aurora background is static under reduced motion`
