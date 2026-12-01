---
name: review-handoffs
description: Checks a specialist's handoff against its brief and done-when check before accepting it. Use whenever a sub-agent returns.
---

# Review a handoff

Check, in order:
1. **Format:** it uses the handoff format from `CLAUDE.md`.
2. **Done when:** the check in the brief is met. Verify it yourself where cheap
   (open the file, run the test command, view the URL).
3. **Files:** every file listed exists; nothing outside the agent's lane was changed.
4. **Rules:** no project rule broken (play money, Netlify only, no secrets, approved dependencies).
5. **Consistency:** it doesn't contradict an earlier decision or another agent's spec.
6. **Open questions:** collect any that need the user.

Outcome:
- **Accept** → mark complete, route outputs to the next agent.
- **Return** → send back with specific, numbered fixes. Don't fix it yourself.
- After two returns for the same problem, tell the user and ask the meta-agent to look
  at the agent's instructions.
