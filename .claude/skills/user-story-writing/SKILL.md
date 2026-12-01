---
name: user-story-writing
description: Writes user stories with acceptance checks for the blackjack proof of concept. Use when turning scope into work the designers and developer can build from.
---

# Write user stories

Write `docs/product/user-stories.md`. Format each story:

```
### US-<n>: <short title>
As a <player type>, I want <action> so that <benefit>.
**Acceptance checks**
- Given <state>, when <action>, then <result>.
**Owner(s):** <agents>  **Priority:** must / later
```

Cover at least: first visit, placing a bet, dealing, hit/stand, double, split, dealer turn,
seeing the result, rebet, running out of chips, returning later, API offline, keyboard play,
reduced motion. Keep each story independent and testable. Number stories so others can cite them.
