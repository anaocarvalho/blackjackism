---
name: card-table-visual-design
description: Visual layout and look of the blackjack table, cards, chips, controls and result banners. Use when designing or reviewing any game screen.
---

# Card table visual design

Layout (top to bottom): header (title, bankroll pill, shoe indicator) → dealer zone (cards + total
badge) → message/result banner → player zone (1–4 hands side by side; active hand highlighted)
→ chip tray + bet total (betting) or action bar (playing) → footer with play-money note.

Specs to write for each element:
- **Card:** API image on a solid white rounded card; size desktop ~96×134, phone ~64×90;
  overlapping fan in a hand; face-down back styled to the theme.
- **Total badge:** small glass pill; soft totals labelled "soft 17"; bust/blackjack colours from tokens.
- **Active hand:** brighter glass edge + subtle glow; inactive hands slightly dimmed.
- **Chips:** $5/$25/$100/$500, circular with edge stripes in token colours; disabled when unaffordable.
- **Action bar:** Hit, Stand, Double, Split as glass buttons; disabled state clearly dimmed, not hidden.
- **Result banner:** overlay glass with outcome colour and amount (+$15.00).
- **Shoe indicator:** "6-deck shoe · 241 cards" (+ "offline deck" when in fallback).

Deliver every screen state: first load, betting, dealing, player turn, split hands, dealer turn,
each outcome, out of chips, offline.
