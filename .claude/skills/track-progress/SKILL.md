---
name: track-progress
description: Keeps a live task list with status for the current request. Use while coordinating work across agents.
---

# Track progress

- Use TaskCreate for each planned task, TaskUpdate to move it through
  `pending → in_progress → completed`, and TaskList to review.
- Mark a task `in_progress` when you delegate it and `completed` only after `review-handoffs` passes.
- A blocked task stays `in_progress`; note the blocker and who can clear it.
- When the user asks "where are we?", answer from the task list in this shape:
  **Done:** … **In progress:** … (who) **Blocked:** … (why) **Next:** …
- For work spanning sessions, append a dated line to `docs/status.md` with what changed.
