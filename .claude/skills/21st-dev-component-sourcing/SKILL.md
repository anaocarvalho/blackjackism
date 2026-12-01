---
name: 21st-dev-component-sourcing
description: How to find and adapt 21st.dev components for the glass UI. Use when sourcing buttons, cards, dialogs, toggles or other UI pieces from 21st.dev.
---

# 21st.dev component sourcing

Source: https://21st.dev. A marketplace of 12,000+ React + Tailwind (shadcn-style) components,
templates and themes, installed with one command per component. Has free and paid plans.

Process:
1. Search for the piece needed (e.g. "glass button", "frosted card", "dialog", "toast", "segmented control").
2. Prefer components that are: Tailwind-only, small, accessible (keyboard + focus states), no heavy deps.
3. Record in `docs/design/component-list.md`: name · URL · author · install command · dependencies ·
   free/paid · where used · token overrides.
4. Specify how to restyle with our tokens (replace hard-coded colours, radii, blur).
5. Send dependencies to Theo; send interactive behaviour to Kai.

shadcn-based components may expect a `components.json` and `cn()` helper; note that for Riley.
