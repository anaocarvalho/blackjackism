# Blackjackism

A **play-money blackjack proof of concept**. Cards come from the free
[Deck of Cards API](https://deckofcardsapi.com) (no key). Stack: React + Vite +
Tailwind with an Apple-style glassmorphic UI, built from React Bits and 21st.dev
components. Hosting: **Netlify only**.

## Status
Research, agent team and skills are in place. **The game is not built yet.**
Don't start building until the user asks.

## The team
The main session runs as **Ace, the orchestrator** (`.claude/settings.json` → `"agent": "orchestrator"`).
Ace delegates to nine specialist sub-agents in `.claude/agents/`:

| Persona | Agent id | Role |
|---|---|---|
| Ace | `orchestrator` | Project lead; the user talks to Ace |
| Mason | `meta-agent` | Builds and improves agents and skills |
| Sloane | `product-strategist` | Scope, success criteria, user stories |
| Dex | `blackjack-expert` | Rules spec, payouts, rules test cases |
| Theo | `solution-architect` | Architecture, state design, dependencies |
| Lumi | `ui-designer` | Glassmorphic visual system |
| Kai | `ux-designer` | Customer journey, micro-interactions |
| Riley | `frontend-developer` | Builds the app |
| Quinn | `qa-engineer` | Tests and bug reports |
| Nova | `netlify-expert` | Netlify deploys |

Specialists cannot spawn other agents; all work routes through Ace.
Skills live in `.claude/skills/<name>/SKILL.md` and are preloaded into the agent that owns them.

## Where things live
| Path | What |
|---|---|
| `docs/` | Research (`deck-of-cards-api.md`, `blackjack-rules.md`), `build-plan.md` |
| `docs/agents/` | Role specs for each agent (the source the agents were built from) |
| `docs/product/`, `docs/design/`, `docs/decisions/`, `docs/qa/` | Outputs agents create as work happens |
| `knowledge/<agent-id>/` | Files the user adds to teach one agent. Each agent reads its own folder before working |
| `knowledge/shared/` | Files every agent reads |
| `.claude/agent-memory/<agent-id>/` | Each agent's own persistent memory (written by the agent) |

## Project rules (every agent)
- Play money only. No payments, purchases, prizes or real-money wagering.
- Netlify is the only hosting platform. Production deploys need QA sign-off and the user's explicit approval.
  **Exception (user decision, 2026-12-01):** changes the user requests through the Agent Console
  (`/agents/`) are pushed straight to `main` by the lead agent once `npm test` and `npm run build` pass.
- No secrets in the repository.
- Rules code stays plain JavaScript, separate from React and network code.
- New dependencies need the architect's (Theo's) approval.
- Stay in your lane: each agent's file lists what it must not do.

## Handoff format (every specialist ends with this)
```
## Handoff from <Persona> (<agent-id>)
**Summary:** 1–3 sentences.
**Files changed:** list of paths (or "none").
**Decisions made:** list, with one-line reasons.
**Checked by:** how the work was verified (tests run, contrast checked, etc.).
**Open questions for the user:** list (or "none").
**Next suggested step:** who should do what next.
```
