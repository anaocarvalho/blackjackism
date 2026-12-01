---
name: rules-test-cases
description: The table of tricky blackjack hands with expected outcomes. Use when writing docs/rules-test-cases.md or checking rules tests.
---

# Rules test cases

Write `docs/rules-test-cases.md` as a table: id, player cards, dealer cards, actions, expected
total(s), expected outcome, expected net on a $10 bet. Minimum set:

| id | Player | Dealer | Actions | Expected |
|---|---|---|---|---|
| T01 | A,K | 9,7 | — | blackjack, +$15 |
| T02 | A,K | A,Q | — | push (both blackjack), $0 |
| T03 | 10,9 | A,K | — | lose to dealer blackjack, −$10 (no actions offered) |
| T04 | A,6 | 10,7 | stand | soft 17 vs 17, push |
| T05 | A,6,10 | 10,7 | hit, stand | hard 17, push |
| T06 | A,A,9 | 10,8 | hit, stand | soft 21 (3 cards, not blackjack) wins +$10 |
| T07 | 10,6,8 | 10,7 | hit | bust −$10; dealer doesn't need to draw |
| T08 | 10,2 | 6,10,K | stand | dealer busts, +$10 |
| T09 | 5,6 + double draws 10 | 10,8 | double | 21 vs 18, +$20 |
| T10 | 5,6 + double draws 3 | 10,8 | double | 14 vs 18, −$20 |
| T11 | 8,8 split → hand 1: 8,3 then hit 7 = 18; hand 2: 8,K = 18 | 10,7 | split, hit, stand, stand | both win 18 vs 17, +$20 total |
| T12 | A,A split → A,K / A,9 | 10,7 | split | 21 (not blackjack) +$10; 20 +$10 |
| T13 | K,10 | 6,5 | split allowed? | yes (equal value) |
| T14 | dealer A,6 | — | dealer play | stands on soft 17 |
| T15 | dealer 10,6 | — | dealer play | hits on 16 |
| T16 | dealer A,5 then 10 | — | dealer play | hard 16 → hits again |
| T17 | 10,6 split ×3 cap | — | split | 4th split refused |
| T18 | all hands bust after split | 10,6 | — | dealer reveals but doesn't draw |

Every case must have exact cards so
QA can force it with a mocked or partial deck (`/api/deck/new/shuffle/?cards=...`).
