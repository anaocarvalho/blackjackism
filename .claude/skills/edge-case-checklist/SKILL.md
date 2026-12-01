---
name: edge-case-checklist
description: Checklist of blackjack edge cases QA must verify before sign-off. Use before signing off any build.
---

# Edge-case checklist

- [ ] Player blackjack vs no dealer blackjack pays 3:2 (incl. odd bets → cents)
- [ ] Both blackjack → push; dealer blackjack ends round before actions
- [ ] Dealer stands on soft 17; hits 16 and multi-ace soft totals correctly
- [ ] Split: equal-value 10s allowed; max 4 hands; split aces one card each; 21 after split pays 1:1
- [ ] Double: only on two cards; bankroll must cover it; one card then auto-stand
- [ ] All hands bust → dealer reveals, doesn't draw
- [ ] Bet > bankroll impossible; bankroll $0 → reset available
- [ ] Reshuffle happens between rounds at ≤ 78 cards, never mid-round
- [ ] API down at start / mid-round / expired deck → play continues
- [ ] Card image failure → drawn card face
- [ ] Rapid double-clicks never draw extra cards
- [ ] Reload mid-round: bankroll correct (bet not lost twice or duplicated)
- [ ] Storage blocked → game still works
