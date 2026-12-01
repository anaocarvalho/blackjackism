---
name: agent-roster-maintenance
description: Keeps the roster docs, team tables, skill index and knowledge folders in sync with the actual agent and skill files. Use after any agent or skill change, or when asked to audit the team.
---

# Roster maintenance

Audit steps:
1. List `.claude/agents/*.md` and `.claude/skills/*/SKILL.md`.
2. For each agent: name, persona and skills match `CLAUDE.md`'s team table,
   the orchestrator's team table and `Agent(...)` allowlist, and `docs/agents/README.md`.
3. Every skill listed in an agent's `skills:` exists, and every skill is owned by at least one agent.
4. Every agent has `knowledge/<agent-id>/README.md`.
5. Every agent file's YAML parses (name and description present).

Report mismatches as a table: item, where it's wrong, fix. Then fix them.
