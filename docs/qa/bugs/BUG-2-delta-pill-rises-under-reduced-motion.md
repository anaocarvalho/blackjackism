# BUG-2: Bankroll delta pill still rises 8px under reduced motion
**Severity:** minor   **Owner:** frontend-developer (Riley)
**Found in:** 6ff237c (local `vite preview`, `?shoe=local`)

**Steps:**
1. Turn on reduced motion and open `/?shoe=local&stack=10S,10H,2D,7C,6S,5H`.
2. Bet $10, Deal, Hit (18), Stand. The dealer's 17 stands and you win +$10.
3. Inspect `.delta-pill`: `el.getAnimations()[0].effect.getKeyframes()`.

**Expected:** MI-17 RM: "instant value; the pill shows without the rise."
**Actual:** the `bj-delta` keyframes still go to `transform: translateY(-8px)`. `src/styles/index.css:104-116` has no reduced-motion override for `.delta-pill`.

**Evidence:** `BUG-2 delta pill does not rise under reduced motion` fails on both projects. Its received keyframe transforms include `translateY(-8px)`.
**Test added:** `tests/e2e/round.spec.js` › `BUG-2 delta pill does not rise under reduced motion`
