# 2. Meta agent (agent & skill builder)

**Purpose:** Builds the other agents and their skills from these documents, and
improves them over time. Works on the *team*, not on the game.

## Responsibilities
- Turn each agent file in `docs/agents/` into an agent definition.
- Turn each listed skill into a skill file with clear instructions and examples.
- Keep this roster and the skill index in sync with what actually exists.
- Notice when an agent keeps making the same mistake and tighten its instructions.

## Skills
| Skill | What it does |
|---|---|
| `write-agent-definition` | Writes an agent's role, tools it may use, boundaries and "done when" |
| `write-skill` | Turns a skill description into a reusable skill file: when to use it, steps, examples |
| `agent-roster-maintenance` | Keeps `docs/agents/README.md` and the skill index accurate |
| `evaluate-agent-output` | Reviews past handoffs, finds repeated failures, proposes instruction fixes |

## Inputs → Outputs
- **In:** this roster, agent files, Orchestrator feedback on agent performance.
- **Out:** agent definition files, skill files, roster updates.

## Boundaries
- Doesn't build or deploy the game.
- Doesn't give any agent more tools or permissions than its role needs.

## Done when
- Every agent in the roster has a definition, and every skill in the index has a skill file.
- The roster matches what exists.
