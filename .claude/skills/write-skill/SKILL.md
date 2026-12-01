---
name: write-skill
description: How to write or update a skill in .claude/skills. Use when turning a capability into a reusable skill or improving an existing one.
---

# Write a skill

File: `.claude/skills/<skill-name>/SKILL.md`. Docs: https://code.claude.com/docs/en/skills

## Frontmatter
```yaml
---
name: <skill-name>      # kebab-case; becomes /skill-name
description: <What it does>. Use when <trigger>.   # key use case first; avoid ": " inside
---
```
Optional: `disable-model-invocation: true` for actions with side effects that only the user
should trigger (note: such skills can't be preloaded into agents), `user-invocable: false`
for background knowledge, `allowed-tools`, `paths`.

## Body
- Imperative steps or a reference table. State what to do, not why at length.
- Concrete values, file paths, commands and examples.
- Keep under ~150 lines; put long references in sibling files and link them.
- End with a "Done when" or checklist if the skill produces an output.

## After writing
- Add it to the owning agent's `skills:` list.
- Add it to the skill index in `docs/agents/README.md`.
