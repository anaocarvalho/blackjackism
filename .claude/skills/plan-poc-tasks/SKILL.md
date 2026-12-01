---
name: plan-poc-tasks
description: Turns a user request into an ordered task plan with an owner agent and a done-when check for each task. Use at the start of any multi-step request.
---

# Plan proof-of-concept tasks

1. Restate the request in one sentence. If the goal is unclear, ask the user one question.
2. List the outputs the request needs (scope doc, rules spec, design spec, code, tests, deploy).
3. For each output, create one task:
   - **Task:** verb + object ("Write the rules spec")
   - **Owner:** agent id (see team table in `CLAUDE.md`)
   - **Inputs:** files or earlier tasks it depends on
   - **Done when:** a check anyone can verify ("every case in rules-test-cases.md passes")
4. Order tasks by dependency. Mark tasks with no dependency between them as parallel.
5. Default order for a feature: product-strategist → blackjack-expert → solution-architect →
   ux-designer + ui-designer (parallel) → frontend-developer → qa-engineer → netlify-expert.
   Drop steps the request doesn't need.
6. Record the plan with the task tools (TaskCreate) so progress is visible.
7. Show the user the plan in a short table only if it has more than three tasks or needs a decision.

Keep plans small. A proof of concept favours fewer, finished tasks over many partial ones.
