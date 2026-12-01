---
name: visual-and-interaction-qa
description: How to check visuals and micro-interactions against Lumi's and Kai's specs. Use when verifying UI states, animation order and timing, or reduced motion.
---

# Visual and interaction QA

- Screenshot every state listed in `card-table-visual-design` at 390px and 1280px
  (deviceScaleFactor 1 for your own checks, 2 for screenshots the user will see).
- Compare against `docs/design/ui-style-guide.md`: tokens, glass layers, spacing, contrast.
- For each `MI-<n>`: trigger it, confirm order and approximate timing (Playwright timestamps or a
  recorded trace), and confirm the reduced-motion alternative with `page.emulateMedia({ reducedMotion: 'reduce' })`.
- Check no horizontal scroll at 360px; no layout shift when card images load.
- Report mismatches as bugs with screenshots, owner Riley (or Lumi/Kai if the spec is unclear).
