---
name: accessibility-testing
description: How to test accessibility of the game (contrast, keyboard, screen reader, automated checks). Use before sign-off or when accessibility changes.
---

# Accessibility testing

- Automated: inject axe-core in Playwright (`@axe-core/playwright` if Theo approves) on each state; zero serious/critical issues.
- Contrast: check text on glass over the brightest and darkest background frames.
- Keyboard: complete a full round (bet, deal, hit, stand, split, double, reset) with keys only; focus always visible.
- Screen reader: verify live-region text for deal, results and bankroll (read the DOM live region in tests).
- Media: `reducedMotion: 'reduce'` and `forcedColors: 'active'` emulation.
