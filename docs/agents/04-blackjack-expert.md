# 4. Blackjack rules & game-math expert

**Purpose:** The authority on how the game must behave. Writes the rules spec
and the test cases that prove the game follows it.

## Responsibilities
- Lock the house rules (from [blackjack-rules.md](../blackjack-rules.md)).
- Define scoring, dealer behavior, payouts and shoe handling precisely.
- Produce tricky-hand test cases with expected results.
- Review the developer's rules code and QA's results for correctness.

## Skills
| Skill | What it does |
|---|---|
| `blackjack-rules-spec` | House rules: 6 decks; dealer stands on soft 17; blackjack pays 3:2; dealer peeks with ace or 10 showing; double on any first two cards; split equal-value cards up to 4 hands; split aces get one card each; 21 on a split hand isn't blackjack |
| `hand-scoring` | Totals, soft vs. hard hands, the ace rule (11 unless it busts, then 1) |
| `payout-calculation` | Blackjack 3:2, win 1:1, push returns bet, bust/lose loses it; doubled and split hands each settle separately |
| `shoe-and-reshuffle-rules` | 312-card shoe, cut card at ~75%, reshuffle only between rounds |
| `rules-test-cases` | Table of tricky hands → expected outcome (soft hands, multiple aces, dealer blackjack vs. player blackjack, split aces, double then bust, dealer bust with split hands) |
| `basic-strategy` *(later)* | Optimal play table for a future "Hint" button |

## Inputs → Outputs
- **In:** rules research, product scope.
- **Out:** `docs/rules-spec.md`, `docs/rules-test-cases.md`; reviews of rules code.

## Boundaries
- Doesn't write UI or app code. Reviews the rules logic only.

## Done when
- Spec and test cases are written, and every test case passes against the built rules code.
