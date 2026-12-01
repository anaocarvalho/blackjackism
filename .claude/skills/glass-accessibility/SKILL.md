---
name: glass-accessibility
description: Keeps glass UI legible and accessible (contrast, fallbacks, transparency preferences). Use when designing or reviewing any text or control on glass.
---

# Glass accessibility

- **Contrast:** text on glass must meet WCAG AA (4.5:1 body, 3:1 large text and UI controls),
  checked against the *worst* background that can show through. Raise fill opacity or add a
  darker scrim behind text if needed.
- **No text on the animated background directly.** Text always sits on a glass panel.
- **Fallback:** `@supports not (backdrop-filter: blur(1px))` → solid semi-opaque fill.
- **`prefers-reduced-transparency: reduce`** → near-opaque fills, no blur.
- **`prefers-contrast: more`** → stronger borders and opaque text backgrounds.
- **Not colour alone:** win/lose/push also shown with words and icons.
- **Focus:** visible focus ring (2px, high contrast) on every control.
- **Touch targets:** at least 44×44 px.
