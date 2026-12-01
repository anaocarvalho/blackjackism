---
name: write-success-criteria
description: Writes measurable success criteria for the proof of concept. Use after scope is agreed or when deciding whether the proof of concept is done.
---

# Write success criteria

Write `docs/product/success-criteria.md`. Each criterion is observable and pass/fail.

Defaults:
| # | Criterion | How it's checked |
|---|---|---|
| 1 | A first-time player can finish a round in under 60 seconds without instructions | Usability review (Kai) |
| 2 | Every case in `docs/rules-test-cases.md` passes | Unit tests (Quinn) |
| 3 | Full rounds play through on phone and desktop sizes | Playwright (Quinn) |
| 4 | The game keeps working when the API is down | Mocked outage test (Quinn) |
| 5 | Text on glass meets WCAG AA contrast | Accessibility check (Quinn) |
| 6 | Reduced-motion mode works | Visual QA (Quinn) |
| 7 | Live on a Netlify URL; smoke test passes | Nova |
| 8 | "Play money only" is visible on first load | Visual QA |

Avoid vague words ("fast", "nice") unless given a number.
