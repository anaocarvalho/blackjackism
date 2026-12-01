---
name: hand-scoring
description: How to score a blackjack hand, including soft and hard totals and the ace rule. Use when computing or checking hand totals.
---

# Hand scoring

Card points: 2–10 face value; J, Q, K = 10; A = 11 or 1.

Algorithm:
1. Add all cards with aces as 11. Count the aces.
2. While total > 21 and aces counted as 11 remain: subtract 10, one ace now counts as 1.
3. **Soft** = at least one ace still counted as 11. Otherwise **hard**.

Examples:
| Cards | Total | Soft? |
|---|---|---|
| A, 6 | 17 | soft |
| A, 6, 10 | 17 | hard |
| A, A | 12 | soft |
| A, A, 9 | 21 | soft |
| A, A, K | 12 | hard |
| A, K | 21 (blackjack) | soft |
| 10, 6, A, A, A | 19 | hard |

Blackjack = exactly two cards totalling 21, not from a split. Bust = total > 21.
Display: show "soft 17" style labels while soft and ≤ 21.

API mapping: `value` "ACE" → A, "KING"/"QUEEN"/"JACK" → 10 points, "2"–"10" → number. Card code uses "0" for ten.
