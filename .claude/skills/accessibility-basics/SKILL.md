---
name: accessibility-basics
description: Front-end accessibility implementation for the game. Use when building any control, announcement or keyboard behaviour.
---

# Accessibility basics

- Real `<button>` elements; `disabled` when not allowed (with a title explaining why where useful).
- Visible `:focus-visible` ring from tokens.
- One `aria-live="polite"` region; announce per Kai's `reduced-motion-and-accessibility-ux` skill.
- Keyboard shortcuts per that skill; ignore them when focus is in an input or on a button
  (avoid double actions).
- Landmarks: `<header>`, `<main>`, `<footer>`; one `<h1>`.
- Card names readable by screen readers; hidden hole card announced as face-down.
- Respect `prefers-reduced-motion` and `prefers-reduced-transparency`.
