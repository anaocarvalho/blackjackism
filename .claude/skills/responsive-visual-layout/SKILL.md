---
name: responsive-visual-layout
description: Responsive layouts for phone, tablet and desktop, including safe areas. Use when designing or reviewing layout at any screen size.
---

# Responsive visual layout

Breakpoints: phone < 640px, tablet 640–1024px, desktop > 1024px.
- **Phone (portrait first):** single column; cards ~64×90; split hands scroll horizontally or
  shrink; chip tray and action bar pinned to the bottom within the thumb zone; 16px side gutters.
- **Tablet:** cards ~80×112; hands side by side.
- **Desktop:** table centred, max width ~1100px; cards ~96×134.
- Respect iPhone safe areas: `padding: env(safe-area-inset-*)`.
- No horizontal page scroll at any width. Test at 360, 390, 768, 1280 px.
