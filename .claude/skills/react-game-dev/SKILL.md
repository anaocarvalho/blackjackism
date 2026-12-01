---
name: react-game-dev
description: How to build the blackjack game in React with a reducer, async draws and derived actions. Use when writing or changing game components, state or hooks.
---

# React game development

- Follow `react-vite-architecture` (folders) and `game-state-design` (phases, state, actions).
- Setup: `npm create vite@latest . -- --template react`, then Tailwind per its Vite guide.
  Scripts: `dev`, `build`, `preview`, `test` (vitest run), `e2e` (playwright test).
- State: `useReducer(gameReducer, initialState)` inside `useGame()`; async draws in the hook:
  set `busy` → await `shoe.draw(n)` → dispatch result → clear `busy`.
- Dealer turn: loop `while (dealerShouldHit(cards))` with an await on `--dealer-pause` between draws.
- Derive, don't store: `canHit`, `canDouble`, `canSplit`, totals come from `src/rules/`.
- Components are small and presentational; `Table` gets data and callbacks from `useGame`.
- Keys: use card objects' stable ids (code + draw index), not array indexes, so animations don't replay.
- Check your work: `npm run build` passes; `npm test` passes; play a round in `npm run dev`.
