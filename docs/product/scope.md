# Blackjackism v1: scope

Owner: Sloane (product-strategist). Status: first draft, for the user to approve.
Sources: `docs/build-plan.md`, `docs/blackjack-rules.md`, user decisions relayed by Ace (2026-12-01).

## Goal
Prove that a polished, glassmorphic, play-money blackjack game using the Deck of Cards API
can be built and deployed to Netlify.

## Audience
Casual players on phone and desktop, including people who have never played blackjack.
They should be able to finish a round without reading instructions.

## Decided house rules (from the user; Dex owns the details)
| Rule | v1 value |
|---|---|
| Shoe | 6 decks, reshuffled between rounds when low (Dex sets the threshold) |
| Dealer on soft 17 | Stands (S17) |
| Blackjack payout | 3:2 |
| Insurance / surrender | Not in v1 |
| Starting bankroll | $1,000 play money |
| Chips | $5, $25, $100, $500 |
| Components | Free React Bits and 21st.dev only; no paid "Pro" components |

Split, double-after-split, re-split and table-limit details come from Dex's rules spec.

## Must-have (v1)
1. **Bet with chips:** tap $5/$25/$100/$500 to build a bet; clear the bet; can't bet more than the bankroll.
2. **Deal:** two cards each, dealer hole card face down; dealer peek on ace or 10-value upcard.
3. **Hit and stand.**
4. **Double down** on the first two cards (needs enough bankroll).
5. **Split** equal-value pairs into separate hands, each with its own bet (needs enough bankroll).
6. **Dealer play:** reveal hole card, draw to 17, stand on soft 17; no draws if every player hand busted.
7. **Payouts and result:** blackjack 3:2, win 1:1, push returns bet, loss/bust loses bet; result shown per hand.
8. **Rebet / new round:** start the next round with the same bet in one tap.
9. **Bankroll saved between visits** (browser storage), with a free, always-available reset to $1,000.
10. **Out of chips:** friendly reset prompt, no dead end.
11. **Glass UI:** Apple-style glass table, cards, chips and controls (Lumi's system), phone and desktop.
12. **Core micro-interactions:** deal, card flip, chip placement, win/lose/bust feedback (Kai's spec),
    plus a reduced-motion mode that follows the OS setting.
13. **Keyboard play:** every action reachable by keyboard with visible focus.
14. **Offline fallback deck:** if the Deck of Cards API fails, play continues on a local shoe.
15. **Play-money messaging:** the copy below, visible on first load and in the footer.
16. **Live on Netlify:** the user deploys manually from `main`; Nova supplies config and a smoke test.

## Later (not v1)
Insurance, surrender, basic-strategy hints, stats/history, sound, themes, leaderboard,
onboarding tutorial, multiple seats, settings panel for house rules.

## Out of scope (never, for this project)
Real-money wagering, payments, purchases, in-app currency sales, prizes or cash-out,
accounts/login, multiplayer, ads, any server-side storage of player data.

## Scope test for new requests
Does it help prove the goal, and does a first-time player need it to finish a round?
If not, it goes to **Later**. Anything that adds work needs the user's approval.

## Play-money copy (final strings)
Kai owns placement and timing; Lumi owns visual treatment. Use the text exactly.

| Id | Where | Text |
|---|---|---|
| PM-1 | First load, visible without scrolling | Free to play · Play money only · No real money involved |
| PM-2 | Footer, always present | For entertainment only. If gambling is causing you problems, help is available. |
| PM-3 | Out-of-chips prompt | Out of chips. Reset to $1,000 and keep playing for fun. |
| PM-4 | Out-of-chips button | Reset to $1,000 |
| PM-5 | Reset control (any time) | Reset bankroll |
| PM-6 | Reset confirm | Start over with $1,000 in play money? |
| PM-7 | Bankroll label (screen readers and tooltip) | Play-money balance |
| PM-8 | API offline notice | Playing with a local deck. Everything still works. |

Guardrails: chips have no value outside the game; resetting is free and unlimited;
no bet timers, streak nudges, near-miss hype or fake scarcity. "$" is used only alongside PM-1/PM-2.
PM-2 "help is available" may link to a neutral support resource; if no link is chosen, plain text is fine.

## Assumptions
- Minimum bet is the smallest chip ($5); maximum bet is the current bankroll unless Dex sets a table limit.
- One player seat, one hand to start (more only via split).
- A round in progress when the page is closed is not resumed. Reloading must not refund or
  double a bet; how that's done is Theo's state design.
- No analytics in v1.

## Open questions for the user
1. Should PM-2 link to a specific help resource, and which one (region matters)?
2. Is a table maximum bet wanted, or is "up to your bankroll" fine?
