---
name: shoe-and-reshuffle-rules
description: How the 6-deck shoe, cut card and reshuffling work, mapped to Deck of Cards API calls. Use when designing or checking shoe handling.
---

# Shoe and reshuffle rules

- Shoe: 6 decks, 312 cards. Create with `GET /api/deck/new/shuffle/?deck_count=6`.
- Cut card: 75% penetration. When `remaining` ≤ 78, finish the current round, then reshuffle.
- Never reshuffle in the middle of a round.
- Reshuffle: `GET /api/deck/<deck_id>/shuffle/` returns all drawn cards and shuffles (it remembers 6 decks).
- If the deck has expired (unused for two weeks) or calls fail, create a new shoe.
- Offline fallback: a locally shuffled 6-deck shoe (Fisher–Yates with `crypto.getRandomValues`)
  with the same cut-card rule.
- Show "Shuffling the shoe" briefly when it happens (Kai specifies the moment).
