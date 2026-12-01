---
name: tailwind-glass-implementation
description: How to implement the glass design tokens in Tailwind with fallbacks. Use when building glass surfaces or wiring tokens into Tailwind.
---

# Tailwind glass implementation

- Load `src/styles/tokens.css` before Tailwind's layers; map tokens into the Tailwind theme
  (colors, borderRadius, boxShadow, fontFamily).
- Create reusable classes in `@layer components`:
```css
.glass { background: var(--glass-fill); border: 1px solid var(--glass-border);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  box-shadow: var(--shadow-soft), inset 0 1px 0 var(--glass-highlight);
  border-radius: var(--radius-panel); }
.glass-strong { background: var(--glass-fill-strong); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgba(20,24,32,0.85); } }
@media (prefers-reduced-transparency: reduce) { .glass { background: rgba(20,24,32,0.92);
  backdrop-filter: none; -webkit-backdrop-filter: none; } }
```
- Use exact token values from Lumi's style guide; never invent new ones.
