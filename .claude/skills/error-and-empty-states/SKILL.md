---
name: error-and-empty-states
description: Designs error and empty states such as API offline, expired deck, zero bankroll and no bet. Use when specifying what happens when something is missing or goes wrong.
---

# Error and empty states

| Situation | What the player sees | Tone |
|---|---|---|
| API unreachable at start | Game loads normally; toast "Playing with an offline deck" | reassuring, once |
| API fails mid-round | Round continues seamlessly with local deck; same toast | invisible if possible |
| Card image fails | Clean drawn card face (rank + suit) | invisible |
| Deck expired | New shoe created silently; "Shuffling the shoe…" | invisible |
| No bet placed | Deal disabled; hint "Tap a chip to bet" | helpful |
| Bet > bankroll | Chip disabled with tooltip "Not enough chips" | factual |
| Bankroll $0 | Friendly panel + "Reset to $1,000" | kind, no pressure |
| Storage blocked | Play works; bankroll just isn't remembered | silent |

Never show raw errors or codes to players. Log details to the console for developers.
