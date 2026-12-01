---
name: reactbits-and-21st-interaction-selection
description: How to pick and tune interaction components from React Bits and 21st.dev for micro-interactions. Use when choosing count-ups, click effects, reveals, toasts or similar.
---

# React Bits and 21st.dev interaction selection

Sources: https://reactbits.dev (animated React components; JS/TS, CSS/Tailwind variants; free + Pro)
and https://21st.dev (React + Tailwind components, one-command install; free + paid).

Candidates by need (verify each exists before choosing):
| Need | Look for |
|---|---|
| Bankroll / bet changes | an animated count-up number component |
| Chip tap | a click/press effect (spark, ripple) kept subtle |
| Banners and panels | animated content / fade-in reveal components |
| Toasts | a small accessible toast/notification from 21st.dev |
| Blackjack win | one tasteful celebration effect, off under reduced motion |
| Buttons | glass buttons with press states (agree look with Lumi) |

For each choice, record in `docs/design/component-list.md`: name · URL · free/paid · dependencies ·
which MI-<n> it implements · timing overrides (to motion tokens) · reduced-motion behaviour.
Prefer CSS-only effects where a library adds little. Dependencies go to Theo; Pro needs the user.
