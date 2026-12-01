---
name: reduced-motion-and-accessibility-ux
description: Accessibility UX for Blackjackism, including reduced motion, keyboard play and screen-reader announcements. Use when designing or reviewing any interaction for accessibility.
---

# Reduced motion and accessibility UX

- **`prefers-reduced-motion: reduce`:** replace slides/flips/shakes with short fades (≤ 150 ms);
  no animated background; no sparkle/confetti; timing pauses shortened.
- **Keyboard:** H = hit, S = stand, D = double, P = split, Enter/Space = deal (when not on a button),
  1–4 = chips, Backspace = clear bet. Visible focus; logical tab order: chips → deal → actions.
- **Screen readers:** one polite live region announces dealt cards ("You: 10 of hearts, 6 of clubs, 16"),
  dealer upcard, results and bankroll changes. Cards have accessible names; hidden hole card is
  "face-down card".
- **Don't rely on colour or motion alone** to convey outcomes.
- **Shortcuts listed** in the help panel.
