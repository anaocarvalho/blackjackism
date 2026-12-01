---
name: browser-e2e-testing
description: How to write and run Playwright browser tests that play full rounds. Use when testing the running app end to end.
---

# Browser end-to-end testing

- Playwright is pre-installed in cloud sessions (`require('playwright')`; don't reinstall browsers).
  Project tests: `@playwright/test`, run with `npx playwright test --trace off`.
- Start the app with `npm run build && npx vite preview --port 4173` (or Playwright `webServer`).
- Projects: desktop (1280×800) and phone (iPhone-size device).
- Scenarios: place bet → deal → hit → stand → result; double; split; out of chips → reset;
  bankroll persists after reload; keyboard-only round.
- Use API mocking (see `api-mocking`) for deterministic hands; never rely on random deals for asserts.
- Select by role and accessible name (`getByRole('button', { name: 'Hit' })`).
- Screenshots on failure; attach to bug reports.
