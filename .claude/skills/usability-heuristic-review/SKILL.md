---
name: usability-heuristic-review
description: Reviews the built game against usability heuristics and the customer journey. Use after a build or preview deploy to find UX problems.
---

# Usability heuristic review

Play the preview (or screenshots from Quinn) as each persona from the journey map. Check:
1. Status is always visible (bet, bankroll, totals, whose turn).
2. Speaks the player's language (no jargon without explanation).
3. Player control (clear bet, rebet, reset; no accidental double actions).
4. Consistency (same glass, same timings, same words).
5. Error prevention (invalid actions disabled, not erroring).
6. Recognition over recall (totals shown; valid actions obvious).
7. Efficiency (rebet in one tap, keyboard shortcuts, fast play).
8. Minimal design (nothing decorative competes with cards and totals).
9. Recovery (offline, out of chips).
10. Help available (help panel, tooltips).

Write findings to `docs/design/usability-review.md`: id, heuristic, issue, severity (blocker/major/minor),
fix, owner. Blockers stop the release.
