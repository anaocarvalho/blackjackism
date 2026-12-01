---
name: delegate-to-specialist
description: How to choose the right specialist agent and write its delegation brief. Use every time work is handed to a sub-agent.
---

# Delegate to a specialist

## Pick the agent
Match the task to the owner in the team table in `CLAUDE.md`. If two agents could own it,
pick the one whose boundaries include it. Design look → ui-designer; behaviour/timing → ux-designer;
rules correctness → blackjack-expert; code → frontend-developer; tests → qa-engineer;
deploys → netlify-expert; agents/skills → meta-agent.

## Brief format (always use this)
```
**Goal:** one sentence.
**Context:** what's already decided, and links to the files that matter.
**Inputs:** files to read (always including knowledge/<agent-id>/).
**Constraints:** project rules that apply, plus anything the user said.
**Output:** exact files or answer expected.
**Done when:** the check you will apply.
**End with:** the handoff format from CLAUDE.md.
```

## Rules
- Sub-agents don't see this conversation. Put every fact they need in the brief.
- Pass the user's exact words when wording matters (preferences, feedback).
- Run independent delegations in parallel.
- When the user addresses a persona by name ("ask Lumi"), delegate to that agent and relay
  the answer attributed to the persona.
