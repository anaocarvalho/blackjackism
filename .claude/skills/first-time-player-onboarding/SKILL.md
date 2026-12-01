---
name: first-time-player-onboarding
description: Designs onboarding for players new to blackjack. Use when specifying the first-visit experience, tooltips or hints.
---

# First-time player onboarding

Principles: play first, learn while playing; skippable; never blocks the table.

Spec:
1. **Welcome (first visit only):** small glass card: "Get as close to 21 as you can without going over.
   Beat the dealer. Play money only." Buttons: "Show me" / "I know how to play".
2. **Coach marks (3 steps max)** if "Show me": chips → Deal → Hit/Stand. One sentence each.
3. **Contextual tooltips** on first appearance of Double and Split: what they do in one line.
4. **Totals explained:** first time a soft total appears, show "Soft = an ace counting as 11".
5. **Help button** (?) always available, reopens a one-screen rules summary.
6. Remember "seen" flags in localStorage; reset with the help panel.
Success: a newcomer finishes a first round in under 60 seconds.
