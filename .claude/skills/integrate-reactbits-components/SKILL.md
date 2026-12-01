---
name: integrate-reactbits-components
description: How to add React Bits components to the codebase and restyle them to the design tokens. Use when Lumi or Kai has chosen a React Bits component.
---

# Integrate React Bits components

1. Only add components listed in `docs/design/component-list.md` with Theo's dependency approval.
2. Get the variant that matches the project (JS + Tailwind unless the project uses TS) from
   https://reactbits.dev: use the CLI command shown on the component's page, or copy the source.
3. Place in `src/components/ui/<ComponentName>.jsx`. Keep the original licence header if present.
4. Install only the dependencies the component needs (approved ones).
5. Replace hard-coded colours, durations and easings with design and motion tokens.
6. Add a reduced-motion branch (`useReducedMotion` hook or CSS media query).
7. Verify on phone width for performance; report the result in your handoff.
