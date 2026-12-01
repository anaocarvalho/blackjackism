# Customer journey: Blackjackism (first draft)

Owner: Kai (UX). Interaction details and exact strings live in
[micro-interactions.md](micro-interactions.md); `MI-n` refers to entries there.

**Personas.** **N** = nervous newcomer (doesn't know the rules, needs guidance without shame).
**R** = casual regular (knows the game, wants speed and one-tap rebet).
**K** = keyboard / screen-reader user (plays with no mouse and no visuals).

**Onboarding decision.** The first draft has a **welcome card plus a help panel (?)** and one-time
**inline hints** shown in the status line (Double, Split, soft total). Multi-step coach marks are
cut: they block the table, and three hints placed in context teach the same things.

| Stage | Player goal | Does | Feels | Friction risk | Delight | MIs | Success signal |
|---|---|---|---|---|---|---|---|
| 1. Arrive | "What is this?" | Sees the table, the welcome card and "Play money only" | Curious; N is wary | Mistakes it for gambling; a slow API leaves a blank table | Table is visible right away; welcome card fades in | MI-21, MI-19 | Table interactive in < 1 s, even if the API is slow |
| 2. Learn | "How do I play?" | Reads the one-line welcome; may open the rules (?) | N is reassured; R skips | A wall of text; a modal blocking play | One sentence, two buttons, Esc closes it | MI-21, MI-22 | N chooses "Show me the rules" or starts betting |
| 3. First bet | "Place a bet" | Taps chips, sees the bet total, presses Deal | In control, a bit excited | Not knowing what to tap; betting over the bankroll | Chip flies to the bet spot with a small spark; bet counts up | MI-1, MI-2, MI-3, MI-6, MI-7 | Bet placed within 10 s |
| 4. Play the hand | "Make a decision" | Hit / Stand / Double / Split | Focused; N is unsure | Invalid actions; "soft" jargon; losing track of which split hand is active | Only valid actions are enabled; one-time hints; clear active-hand ring | MI-4, MI-5, MI-6, MI-7, MI-8, MI-9, MI-10, MI-11 | No disabled button pressed twice; no stalls of more than 5 s |
| 5. Outcome | "Did I win?" | Watches the dealer flip and draw, then the result | Tension, then relief or "oh well" | Result too slow or unclear; losses buried | Flip, then a result in < 300 ms; honest net amount; bankroll counts | MI-5, MI-12 to MI-17 | Player can say the result and net amount |
| 6. Keep playing | "Again!" | Rebet & deal, or New bet | Flow | Re-entering the bet each round; dead time | One-tap or Enter rebet; Fast play toggle | MI-18, MI-23 | R rebets in one action |
| 7. Out of chips | "Now what?" | Sees a calm panel; resets | Mild disappointment | Shame; upsell; pressure | Kind copy; instant, free reset | MI-20 | Reset in one tap, with no extra steps |
| 8. Return visit | "Pick up where I left off" | Opens the app again | Recognised | Lost bankroll; welcome card shown again | "Welcome back · Bankroll $1,240" in the status line | MI-21 | Bankroll and seen flags restored |
| Side: API offline | "Can I still play?" | Plays normally | Unaware, or briefly informed | Error screen; a round frozen halfway | One toast, once per session; local deck takes over mid-round | MI-19 | No round is lost to the network |

**Persona checks per stage.**
- **N:** the welcome card explains the goal in one line. Hints appear the first time Double, Split
  or a soft total shows up. Losses are calm. Reset carries no judgement.
- **R:** Fast play toggle; rebet with Enter; shortcuts H/S/D/P; the welcome card never returns
  after it is dismissed.
- **K:** every action has a key and a focusable button. Focus moves to the first useful control
  at each phase. One polite live region speaks cards, totals, results and the bankroll.
  Outcomes are never shown by colour or motion alone.

## Top 5 friction points and fixes
1. **Slow or failed API stalls the first deal.** Fix: the Deal button shows a spinner after 300 ms.
   After 2.5 s, switch to the local deck and show the offline toast once (MI-19).
2. **Newcomer doesn't know what "soft 17", Double or Split mean.** Fix: one-time inline hints in the
   status line, plus "Soft" spelled out in the total badge (MI-8, MI-10, MI-11).
3. **Losing track of the active hand after a split.** Fix: active-hand ring and lift, a
   "Hand 2 of 3" status line, and inactive hands dimmed (MI-9).
4. **Re-entering the bet every round.** Fix: "Rebet $25 & deal" as the primary result action
   (Enter), with "New bet" as secondary (MI-18). Rebet always uses the base bet, never the
   doubled or split total.
5. **Accidental double actions (double-tap Hit, key repeat).** Fix: actions lock while their card
   animates (≤ 320 ms), `event.repeat` is ignored, and input is never queued (MI-7).
