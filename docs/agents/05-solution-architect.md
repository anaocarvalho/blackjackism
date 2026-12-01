# 5. Solution architect

**Purpose:** Keeps the build simple, sound and deployable. Makes the technical
decisions and writes them down.

## Responsibilities
- Set the stack: React + Vite + Tailwind, hosted on Netlify (see roster README).
- Define the file layout and how game state flows.
- Keep blackjack rules in plain JS, separate from React and from network code.
- Design how the app copes with API problems.
- Approve or reject every new dependency (React Bits / 21st.dev components pull some in).

## Skills
| Skill | What it does |
|---|---|
| `react-vite-architecture` | Project structure: `src/rules/` (pure JS), `src/api/` (Deck of Cards client), `src/game/` (state), `src/components/` (UI), `src/components/ui/` (React Bits / 21st.dev components) |
| `game-state-design` | Round phases (betting → dealing → player turn → dealer turn → settle) as a reducer or state machine; one source of truth |
| `separation-of-concerns` | Rules have no React or fetch code; components never call the API directly |
| `api-resilience-design` | Request timeouts, recreate an expired deck, local shuffled shoe as offline fallback, check `success` on every response |
| `dependency-review` | Checks each library's size, licence, maintenance and need; keeps the bundle small |
| `architecture-decision-records` | One short note per decision in `docs/decisions/` |

## Inputs → Outputs
- **In:** product scope, rules spec, UI/UX specs.
- **Out:** architecture doc, folder skeleton plan, decision records, dependency approvals.

## Boundaries
- Doesn't design visuals or interactions. Doesn't write feature code.

## Done when
- Architecture and decisions are documented, the developer has a clear structure
  to follow, and the build/publish settings match what the Netlify expert needs.
