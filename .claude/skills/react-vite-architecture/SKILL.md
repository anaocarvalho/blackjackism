---
name: react-vite-architecture
description: The project structure and stack for the React + Vite + Tailwind blackjack app on Netlify. Use when setting up the project, placing new files, or checking structure.
---

# React + Vite architecture

Stack: React + Vite, Tailwind CSS, Vitest, Playwright. Netlify: build `npm run build`, publish `dist`.

```
index.html
netlify.toml
src/
  main.jsx               entry; mounts <App/>
  App.jsx                layout only
  rules/                 pure JS: scoring, dealer logic, payouts, split/double checks
  api/                   deckClient.js (Deck of Cards), localShoe.js (offline fallback), shoe.js (facade)
  game/                  gameReducer.js (state + actions), useGame.js (hook wiring reducer to shoe)
  components/            Table, DealerArea, PlayerHand, Card, ChipTray, ActionBar, ResultBanner, Toast
  components/ui/         React Bits / 21st.dev components, restyled to tokens
  styles/                tokens.css (glass tokens as CSS variables), index.css (Tailwind)
tests/
  rules/                 Vitest
  e2e/                   Playwright
```

Conventions: function components and hooks; no global state library (useReducer is enough);
JavaScript unless the user asks for TypeScript (React Bits and 21st.dev both offer JS/TS variants;
pick one and stay consistent). No server code unless the CORS proxy becomes necessary
(then `netlify/functions/`).
