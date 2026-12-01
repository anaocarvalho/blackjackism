---
name: blackjack-rules-spec
description: The exact house rules for Blackjackism. Use when writing or checking the rules spec, answering any rules question, or reviewing rules code.
---

# Blackjack rules spec

Write and own `docs/rules-spec.md`. Default house rules:

| Rule | Value |
|---|---|
| Decks | 6 (312 cards), from the Deck of Cards API, `deck_count=6` |
| Dealer soft 17 | **Stands** (S17) |
| Blackjack payout | 3:2 |
| Dealer peek | Yes, when the upcard is an ace or 10-value; dealer blackjack ends the round before player actions |
| Double down | Any first two cards; one card, then the hand stands |
| Double after split | Allowed |
| Split | Equal-value cards (K+10 allowed); up to 4 hands total |
| Split aces | One card each, then stand; no re-splitting aces |
| 21 after split | Counts as 21, not blackjack (pays 1:1) |
| Insurance / surrender | Not offered in v1 |
| Minimum bet | $5; maximum = bankroll |
| Starting bankroll | $1,000 play money |
| Reshuffle | Between rounds once ≤ 25% of the shoe remains (≤ 78 cards) |

Round order: bet → deal (player, dealer up, player, dealer hole) → peek → player hands in
order left to right → dealer reveals and draws to 17+ (skipped if every player hand busted)
→ settle each hand separately.

Any change to these rules needs the user's approval.
