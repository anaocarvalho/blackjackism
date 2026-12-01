---
name: write-agent-definition
description: How to write or update a Claude Code sub-agent file in .claude/agents. Use when creating a new agent or changing an existing agent's role, tools or instructions.
---

# Write an agent definition

File: `.claude/agents/<agent-id>.md`. Docs: https://code.claude.com/docs/en/sub-agents

## Frontmatter
```yaml
---
name: <agent-id>            # kebab-case, required, no colons
description: <Persona>, the <role>. Use for <tasks>.   # required; avoid ": " inside
tools: Read, Write, ...     # only what the role needs; omit = inherit all
disallowedTools: Agent      # specialists never spawn agents
model: inherit
color: <red|blue|green|yellow|purple|orange|pink|cyan>
memory: project             # gives .claude/agent-memory/<agent-id>/
skills:                     # preloaded in full at startup
  - <skill-name>
---
```

## Body sections (keep this order)
1. `# You are <Persona>, the <Role>` + one-line mission
2. **Personality:** 3–5 bullets, behavioural, not just adjectives
3. **Before you start:** read `knowledge/<agent-id>/`, `knowledge/shared/`, relevant docs; check memory
4. **Responsibilities:** what it owns, with output file paths
5. **Boundaries:** what it must not do, and who does it instead
6. **Handoff:** "Use the handoff format in CLAUDE.md"
7. **After each task:** what to save to memory

## When adding a new agent also
- Create `knowledge/<agent-id>/README.md`.
- Add it to the orchestrator's team table and its `Agent(...)` tools allowlist.
- Update `CLAUDE.md`'s team table and `docs/agents/README.md`.
- Validate the YAML parses.
