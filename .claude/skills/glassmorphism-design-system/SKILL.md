---
name: glassmorphism-design-system
description: The Apple-style glass recipe and depth layers for Blackjackism. Use when designing or reviewing any glass surface.
---

# Glassmorphism design system

## The recipe (per glass surface)
- **Fill:** white or tinted at low opacity (light glass 0.10–0.18; dark glass rgba(20,24,32,0.35–0.55)).
- **Blur:** `backdrop-filter: blur(16–28px) saturate(160–180%)` (+ `-webkit-` prefix for Safari).
- **Edge:** 1px border rgba(255,255,255,0.18–0.30); a brighter top edge (inner highlight) sells the glass.
- **Shadow:** soft and wide, e.g. `0 8px 32px rgba(0,0,0,0.25)`; no hard drop shadows.
- **Radius:** generous and consistent (panels 24px, buttons 14px, chips round).
- **Behind it:** a vivid but slow background (deep green-teal felt gradient or an aurora-style
  animated background) so the blur has colour to work with.

## Depth layers
1. **Background:** felt colour field / animated gradient (no text).
2. **Table glass:** dealer and player zones, large soft panels.
3. **Control glass:** chip tray, action bar, bankroll pill; slightly more opaque, sharper edge.
4. **Overlay glass:** result banner, toasts, dialogs; highest opacity, strongest shadow.

Cards are solid (real cards aren't glass) and sit on the glass with a soft contact shadow.

## Inspiration
Apple's frosted materials and Liquid Glass look: translucent, layered, light-reactive, content first.
Use the feel, not Apple's logos, icons or trademarks.
