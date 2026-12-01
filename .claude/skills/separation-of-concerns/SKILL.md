---
name: separation-of-concerns
description: The boundaries between rules, API, state and UI code. Use when reviewing structure or deciding where code belongs.
---

# Separation of concerns

| Layer | May import | Must not |
|---|---|---|
| `src/rules/` | nothing (pure JS) | React, fetch, DOM, timers |
| `src/api/` | nothing from UI | React, DOM, game rules |
| `src/game/` | rules, api | DOM, styling |
| `src/components/` | game hook, rules (read-only helpers) | fetch, direct API calls |

Checks: rules tests run in Node with no browser; swapping the API for the local shoe needs no UI
change; components get everything from `useGame`. Flag violations in review with the file and line.
