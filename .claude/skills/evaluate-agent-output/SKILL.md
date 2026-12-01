---
name: evaluate-agent-output
description: Diagnoses why an agent keeps producing poor or off-lane output and proposes instruction fixes. Use when the orchestrator returns the same kind of work twice or the user complains about an agent.
---

# Evaluate agent output

1. Collect evidence: the brief, the handoff, what was wrong (from the orchestrator or user).
2. Classify the failure:
   - **Missing knowledge** → add to the agent's skill or ask the user to add a file to `knowledge/<agent-id>/`
   - **Unclear boundary** → tighten "Boundaries" with who owns the thing instead
   - **Wrong tools** → add or remove tools (least privilege)
   - **Vague brief** → improve the `delegate-to-specialist` skill instead of the agent
   - **Skill too long or contradictory** → simplify
3. Make the smallest change that would have prevented the failure.
4. Write a one-line entry in your memory: date, agent, failure, fix.
5. Hand off the diff summary to the orchestrator.
