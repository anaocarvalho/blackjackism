# Agent roster: Blackjack proof of concept

Ten agents for building and shipping a simple blackjack proof of concept on
**Netlify**, using the [Deck of Cards API](../deck-of-cards-api.md) and the
[blackjack rules research](../blackjack-rules.md).

> Status: **built.** These spec files are the source; the working agents are in
> `.claude/agents/` and the skills in `.claude/skills/`. See "Built agents" below.

## The team

| # | Agent | One-line job | File |
|---|---|---|---|
| 1 | **Orchestrator** | Your single point of contact; plans, delegates, reviews, reports | [01-orchestrator.md](01-orchestrator.md) |
| 2 | **Meta agent** | Builds and improves the other agents and their skills | [02-meta-agent.md](02-meta-agent.md) |
| 3 | **Product & business strategist** | Scope, success criteria, play-money positioning | [03-product-business-strategist.md](03-product-business-strategist.md) |
| 4 | **Blackjack rules & game-math expert** | Rules spec, payouts, test cases | [04-blackjack-expert.md](04-blackjack-expert.md) |
| 5 | **Solution architect** | Structure, state design, tech decisions | [05-solution-architect.md](05-solution-architect.md) |
| 6 | **UI designer (glassmorphism)** | Apple-style glass visual system and components | [06-ui-designer.md](06-ui-designer.md) |
| 7 | **UX & customer-journey designer** | Player journey, micro-interactions, feel | [07-ux-designer.md](07-ux-designer.md) |
| 8 | **Front-end game developer** | Builds the game and API client | [08-frontend-developer.md](08-frontend-developer.md) |
| 9 | **QA / test engineer** | Rules tests, browser tests, bug reports | [09-qa-engineer.md](09-qa-engineer.md) |
| 10 | **Netlify deployment expert** | Config, previews, production deploys | [10-netlify-expert.md](10-netlify-expert.md) |

## How they work together

```
                    You
                     │
               1. Orchestrator  ◄────────── 2. Meta agent
                     │                    (builds/tunes agents;
                     │                     not in the game flow)
   ┌──────────┬──────┴────┬───────────┬─────────────┐
   ▼          ▼           ▼           ▼             ▼
3. Product  4. Blackjack 5. Architect 6. UI  ◄──► 7. UX
   scope      rules spec   design      visual       journey +
   │          + test cases │           system       micro-interactions
   └──────────┴───────────┴─────┬─────┴─────────────┘
                                ▼
                     8. Front-end developer  ◄── bugs ──┐
                                │                       │
                                ▼                       │
                         9. QA engineer ────────────────┘
                                │ passes
                                ▼
                     10. Netlify expert → preview link → you approve → production
```

### Typical request flow

1. **You** tell the Orchestrator what you want.
2. **Product strategist** confirms scope and success criteria.
3. **Blackjack expert** produces the rules spec and tricky-hand test cases.
4. **Architect** decides structure and state design.
5. **UX designer** maps the player journey and specifies micro-interactions;
   **UI designer** produces the glass visual system. They work as a pair.
6. **Front-end developer** builds it.
7. **QA** tests rules and plays it in a browser; bugs go back to the developer.
8. **Netlify expert** ships a preview link; after your approval, production.
9. **Orchestrator** reports back with the link and any open decisions.

## Who can call whom

Current Claude Code lets sub-agents spawn their own sub-agents (up to three
levels by default). This team deliberately doesn't use that:

- **Ace (orchestrator) runs as the main session** (`.claude/settings.json` →
  `"agent": "orchestrator"`) and is the only agent allowed to dispatch others
  (`tools: Agent(...)` allowlist of the nine specialists).
- **Specialists have `disallowedTools: Agent`**, so all work routes through Ace.
  Arrows between specialists in the diagram mean "output feeds into", routed by Ace.

## Built agents

**Status: built.** Agent files are in `.claude/agents/`, skills in
`.claude/skills/<name>/SKILL.md` (65 skills, each preloaded into its owning agent),
knowledge folders in `knowledge/<agent-id>/`.

| Persona | Agent id | Personality in a line | Colour |
|---|---|---|---|
| **Ace** | `orchestrator` | Calm, friendly casino floor manager; decisive, protects your time | yellow |
| **Mason** | `meta-agent` | Master craftsperson who builds tools for other craftspeople | purple |
| **Sloane** | `product-strategist` | Upbeat startup product lead; "Love it. Not for version 1." | blue |
| **Dex** | `blackjack-expert` | Veteran dealer turned probability nerd; exact, dry humour | green |
| **Theo** | `solution-architect` | Calm minimalist; "What's the simplest thing that works?" | cyan |
| **Lumi** | `ui-designer` | Obsessed with light, material and restraint | pink |
| **Kai** | `ux-designer` | The player's advocate; loves tiny details | orange |
| **Riley** | `frontend-developer` | Practical craftsperson developer; honest about trade-offs | red |
| **Quinn** | `qa-engineer` | Friendly sceptic; nothing works until it's seen working | blue |
| **Nova** | `netlify-expert` | Calm launch controller; checklists before every launch | cyan |

### Talking to them
- Start Claude Code in this repo: you're talking to **Ace**.
- Ask for anyone by name: "Ask Lumi for three glass colour directions",
  "Have Dex explain soft 17". Ace delegates and relays the answer.
- Or address one directly with an @-mention: `@agent-ui-designer ...`.
- Teach any agent by adding files to `knowledge/<agent-id>/`.
- Each agent also builds its own memory in `.claude/agent-memory/<agent-id>/`.
- To run a session without Ace, remove the `"agent"` line from `.claude/settings.json`,
  or start one specialist as the main session with `claude --agent <agent-id>`.

## Stack decision (changed by the UI/UX agents)

The first build plan proposed plain HTML/JS with no build step.
**21st.dev and React Bits are both React component libraries** (React Bits:
React with JS/TS and CSS or Tailwind variants; 21st.dev: React + Tailwind + shadcn).
To use them, the stack becomes:

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS (+ a small set of glass design tokens) |
| Components | React Bits and 21st.dev, copied into the repo via their CLIs |
| Animation | Whatever chosen components depend on (commonly Motion/Framer Motion or GSAP); architect approves each dependency |
| Hosting | Netlify: build command `npm run build`, publish directory `dist` |

The rules code (`rules.js`) stays plain JavaScript with no React, so it can be
tested on its own. See [build-plan.md](../build-plan.md).

## Shared conventions for every agent

- **Read first:** `docs/` (research, rules, build plan, this roster).
- **Hand back:** a short summary, files changed, decisions made, open questions.
- **Done when:** each agent file lists its own "done when" checks; the
  Orchestrator verifies them before moving on.
- **Stay in lane:** each file lists what the agent must *not* do.
- **No real money:** this is a play-money game. Nothing may add payments,
  prizes or real-money wagering.

## Skill index

Every skill named in the agent files, for turning into skill files later.
Skills marked *(later)* aren't needed for the first proof of concept.

| Agent | Skills |
|---|---|
| Orchestrator | `plan-poc-tasks`, `delegate-to-specialist`, `track-progress`, `review-handoffs`, `report-to-user` |
| Meta agent | `write-agent-definition`, `write-skill`, `agent-roster-maintenance`, `evaluate-agent-output` |
| Product strategist | `define-poc-scope`, `write-success-criteria`, `play-money-positioning`, `user-story-writing` |
| Blackjack expert | `blackjack-rules-spec`, `hand-scoring`, `payout-calculation`, `shoe-and-reshuffle-rules`, `rules-test-cases`, `basic-strategy` *(later)* |
| Architect | `react-vite-architecture`, `game-state-design`, `separation-of-concerns`, `api-resilience-design`, `dependency-review`, `architecture-decision-records` |
| UI designer | `glassmorphism-design-system`, `design-tokens`, `card-table-visual-design`, `reactbits-component-selection`, `21st-dev-component-sourcing`, `glass-accessibility`, `responsive-visual-layout`, `visual-performance-budget` |
| UX designer | `customer-journey-mapping`, `first-time-player-onboarding`, `micro-interaction-design`, `motion-and-timing-spec`, `game-feedback-states`, `error-and-empty-states`, `reduced-motion-and-accessibility-ux`, `responsible-play-ux`, `usability-heuristic-review`, `reactbits-and-21st-interaction-selection` |
| Front-end developer | `react-game-dev`, `deck-of-cards-api-client`, `card-rendering`, `integrate-reactbits-components`, `integrate-21st-dev-components`, `tailwind-glass-implementation`, `animation-implementation`, `local-storage-bankroll`, `accessibility-basics` |
| QA engineer | `unit-test-rules`, `browser-e2e-testing`, `api-mocking`, `edge-case-checklist`, `visual-and-interaction-qa`, `accessibility-testing`, `bug-reporting` |
| Netlify expert | `netlify-toml-config`, `netlify-cli-deploy`, `deploy-previews`, `security-headers`, `netlify-functions-proxy` *(only if needed)*, `post-deploy-smoke-test` |
