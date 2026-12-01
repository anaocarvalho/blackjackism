---
name: payout-calculation
description: How bets settle for every outcome, including doubled and split hands. Use when computing or checking payouts and bankroll changes.
---

# Payout calculation

The bet is taken from the bankroll when placed (and again for each double or split).
At settlement, each hand returns:

| Outcome | Returned to bankroll | Net |
|---|---|---|
| Blackjack (natural, not split) | bet × 2.5 | +1.5 × bet |
| Win | bet × 2 | +bet |
| Push | bet × 1 | 0 |
| Lose / bust | 0 | −bet |

Rules:
- Doubled hand: its bet is already doubled, then use the table.
- Each split hand settles on its own against the dealer's final hand.
- Player bust loses even if the dealer later busts.
- Dealer blackjack (after peek): player blackjack pushes; every other hand loses its original bet only.
- Both blackjack → push.
- 3:2 on odd bets produces cents (e.g. $5 → $7.50 win). Keep cents; display 2 decimals only when needed.

Worked example: bet $10, split 8s, double the second hand. Hands: $10 and $20.
Dealer busts → returns $20 + $40 = $60, net +$30.
