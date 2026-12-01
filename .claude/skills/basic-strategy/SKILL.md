---
name: basic-strategy
description: Basic strategy for 6-deck, dealer-stands-on-soft-17 blackjack. Use when explaining optimal play or specifying a future Hint feature (later scope).
---

# Basic strategy (6 decks, S17, DAS, no surrender)

Dealer upcard columns 2–10, A. H = hit, S = stand, D = double (else hit), Ds = double (else stand), P = split.

**Hard totals**
| Player | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| 8 or less | H | H | H | H | H | H | H | H | H | H |
| 9 | H | D | D | D | D | H | H | H | H | H |
| 10 | D | D | D | D | D | D | D | D | H | H |
| 11 | D | D | D | D | D | D | D | D | D | D |
| 12 | H | H | S | S | S | H | H | H | H | H |
| 13–16 | S | S | S | S | S | H | H | H | H | H |
| 17+ | S | S | S | S | S | S | S | S | S | S |

**Soft totals**
| Player | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| A,2–A,3 | H | H | H | D | D | H | H | H | H | H |
| A,4–A,5 | H | H | D | D | D | H | H | H | H | H |
| A,6 | H | D | D | D | D | H | H | H | H | H |
| A,7 | S | Ds | Ds | Ds | Ds | S | S | H | H | H |
| A,8–A,9 | S | S | S | S | S | S | S | S | S | S |

**Pairs**
| Pair | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | A |
|---|---|---|---|---|---|---|---|---|---|---|
| A,A / 8,8 | P | P | P | P | P | P | P | P | P | P |
| 10,10 | S | S | S | S | S | S | S | S | S | S |
| 9,9 | P | P | P | P | P | S | P | P | S | S |
| 7,7 | P | P | P | P | P | P | H | H | H | H |
| 6,6 | P | P | P | P | P | H | H | H | H | H |
| 5,5 | treat as hard 10 |
| 4,4 | H | H | H | P | P | H | H | H | H | H |
| 2,2 / 3,3 | P | P | P | P | P | P | H | H | H | H |

Hint feature (later): recommend the action; if D isn't allowed (3+ cards), fall back to H (or S for Ds).
