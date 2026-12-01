---
name: design-tokens
description: Defines the design tokens (colour, glass, radius, shadow, spacing, type, motion) as Tailwind theme values and CSS variables. Use when creating or changing any visual value.
---

# Design tokens

Put tokens in `src/styles/tokens.css` as CSS variables and expose them in the Tailwind theme.
Components use tokens only, never raw values.

Starting set (adjust in the style guide):
```css
:root {
  --felt-1: #0b3d2e; --felt-2: #0f5a43; --felt-glow: #2dd4bf;
  --glass-fill: rgba(255,255,255,0.12); --glass-fill-strong: rgba(255,255,255,0.20);
  --glass-border: rgba(255,255,255,0.24); --glass-highlight: rgba(255,255,255,0.45);
  --glass-blur: 20px; --glass-blur-strong: 28px; --glass-saturate: 170%;
  --shadow-soft: 0 8px 32px rgba(0,0,0,0.25); --shadow-card: 0 4px 12px rgba(0,0,0,0.35);
  --radius-panel: 24px; --radius-control: 14px; --radius-card: 10px;
  --text-primary: rgba(255,255,255,0.96); --text-secondary: rgba(255,255,255,0.72);
  --win: #34d399; --lose: #f87171; --push: #fbbf24; --blackjack: #fde68a;
  --chip-5: #ef4444; --chip-25: #22c55e; --chip-100: #111827; --chip-500: #8b5cf6;
  --font-ui: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-6: 24px; --space-8: 32px;
}
```
Motion tokens (durations, easings) are owned by Kai; reference them, don't redefine them.
