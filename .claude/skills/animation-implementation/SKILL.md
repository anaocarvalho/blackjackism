---
name: animation-implementation
description: How to implement micro-interactions to Kai's timing spec with reduced-motion support. Use when building any animation.
---

# Animation implementation

- Implement each `MI-<n>` from `docs/design/micro-interactions.md` exactly; cite the id in a code comment.
- Motion tokens become CSS variables (`--dur-*`, `--ease-*`) and a JS constants file for async waits.
- Animate `transform` and `opacity` only.
- Use CSS transitions/keyframes first; use the approved animation library only where CSS can't
  (springs, layout animations, sequences).
- Reduced motion: honour `prefers-reduced-motion` in CSS and in JS waits (shorten pauses).
- Animations must not replay on re-render: stable keys, and remove entry classes on `animationend`.
- Input is blocked (`busy`) only while a draw or sequenced animation is in progress.
