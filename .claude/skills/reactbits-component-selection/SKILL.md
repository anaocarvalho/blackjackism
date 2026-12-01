---
name: reactbits-component-selection
description: How to pick and restyle React Bits visual components for the glass UI. Use when choosing backgrounds, glass surfaces or text effects from reactbits.dev.
---

# React Bits component selection (visual)

Source: https://reactbits.dev. Free, open-source animated React components (220+), each with
JS/TS and CSS/Tailwind variants, installable via CLI or copy-paste. Some are "Pro" (paid).

Look for:
- **Background:** one animated background (e.g. Aurora or a similar slow gradient) behind the table.
- **Glass surfaces:** glass/frosted surface components for panels and buttons, if they beat our CSS recipe.
- **Text effects:** subtle effects for the "Blackjack!" banner or title only.

For each pick record in `docs/design/component-list.md`:
name · URL · variant (JS+Tailwind preferred) · free/Pro · dependencies it pulls in ·
where used · token overrides · performance cost · phone fallback.

Rules: verify each component exists on the site before listing it; one animated background max;
free components only unless the user approves Pro; dependencies go to Theo for approval;
agree interaction components with Kai.
