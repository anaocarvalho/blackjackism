# Micro-interactions: Blackjackism (first draft)

Owner: Kai (UX). Kai owns behaviour, timing and copy; Lumi owns looks (colour, glass, glow, shadow).
All motion is CSS transitions/keyframes plus `requestAnimationFrame` for numbers. No animation library.
Money format: `$1,000`; cents only when fractional (`$37.50`); signed deltas `+$25` / `−$25` (U+2212).
Bankroll display = **available** chips: a bet is deducted when it is placed, and returns are added at settle.

## 1. Motion tokens (paste into `src/styles/motion.css`)
```css
:root {
  --speed: 1;                                   /* Fast play sets 0.5 */
  --dur-press:    calc(120ms * var(--speed));
  --dur-fast:     calc(180ms * var(--speed));
  --dur-card:     calc(320ms * var(--speed));
  --dur-flip:     calc(450ms * var(--speed));
  --dur-result:   calc(600ms * var(--speed));
  --stagger-deal: calc(180ms * var(--speed));
  --dealer-pause: calc(450ms * var(--speed));
  --dur-toast:    5000ms;                       /* reading time: never scaled */
  --ease-out:     cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out:  cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring:  cubic-bezier(0.34, 1.56, 0.64, 1); /* about 6% overshoot */
  --lift-chip: -6px;  --shake-dist: 4px;  --dim-bust: 0.55;  --dim-inactive: 0.6;
}
:root[data-fast-play="true"] { --speed: 0.5; }
@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-press: 0ms; --dur-fast: 120ms; --dur-card: 150ms; --dur-flip: 150ms;
    --dur-result: 150ms; --stagger-deal: 60ms; --dealer-pause: 250ms;
    --ease-spring: var(--ease-out); --lift-chip: 0px; --shake-dist: 0px;
  }
}
```
JS sequencing (deal and dealer timers) must read the same values, using
`getComputedStyle(document.documentElement)` or a mirrored constants module that applies
`speed` and `matchMedia('(prefers-reduced-motion: reduce)')`.
Budgets: full deal ≤ 1.2 s; result ≤ 300 ms after the last card lands; an input lock never
lasts longer than the animation that explains it. Input is **dropped, never queued**, during a lock.

## 2. Interactions (MI-1 to MI-24)
Each entry gives: Trigger · Rules / Feedback / Timing · Reduced motion (RM) / Component / Accessibility (A11y).

### MI-1 Chip tap
- **Trigger:** click/tap a chip, or keys 1–4. **Rules:** only in Betting or Result state (a tap in Result starts a new bet, MI-18). Only when chip value ≤ bankroll.
- **Feedback:** the chip presses (scale 0.94), then a ghost copy flies from the chip to the bet spot (translate plus a slight arc via `translateY(var(--lift-chip))`). The stack lands with a spring (scale 1→1.06→1). Spark burst at the tap point. `navigator.vibrate?.(10)` if supported.
- **Timing:** press `--dur-press`; fly `--dur-card` `--ease-out`; land `--dur-press` `--ease-spring`; spark 320 ms. Rapid taps each spawn their own ghost; none are blocked.
- **RM:** no fly and no spark; the stack fades in 150 ms. **Component:** ClickSpark (React Bits) for the spark; ghost fly is custom CSS. **A11y:** chips are buttons named "Add $25 chip". The live region announces "Bet $30. Bankroll $970." after 500 ms of no taps (debounced).

### MI-2 Bet count-up
- **Trigger:** the bet changes (chip, clear, rebet, double, split). **Feedback:** the bet total and bankroll animate numerically to their new values. The bet label pops (scale 1→1.08→1).
- **Timing:** `--dur-fast` easeOutCubic via rAF (bet and bankroll during betting); pop `--dur-press` `--ease-spring`. A new target mid-count restarts from the current displayed value.
- **RM:** values swap instantly. **Component:** CountUp (React Bits), recreated (see component list). **A11y:** the number itself is `aria-hidden` while counting; the live region carries the final value.

### MI-3 Clear bet
- **Trigger:** Clear button or Backspace/Delete. **Rules:** Betting state with bet > 0.
- **Feedback:** the bet stack slides back toward the chip tray and fades; the bet counts down to $0 and the bankroll counts up. **Timing:** `--dur-card` `--ease-in-out`.
- **RM:** 150 ms fade. **Component:** custom. **A11y:** "Bet cleared. Bankroll $1,000." Focus moves to the $25 chip.

### MI-4 Deal sequence
- **Trigger:** Deal (Enter/Space). **Rules:** bet ≥ $5. If the shoe needs shuffling, MI-24 runs first. The table clears earlier cards with a `--dur-fast` fade.
- **Feedback:** 4 cards in order player, dealer up, player, dealer hole (face down). Each card slides from the shoe element's position (fallback offset `translate(120px,-160px)`), rotates −6°→0 and fades in. The player total badge appears when the 2nd player card lands, never earlier. If the API takes > 300 ms, Deal shows a spinner and the label "Dealing…".
- **Timing:** card `--dur-card` `--ease-out`; starts at 0 / 180 / 360 / 540 ms (`--stagger-deal`); last card lands at 860 ms. Animation starts only once all 4 cards are known.
- **RM:** each card fades in 150 ms, 60 ms apart; no slide or rotate. **Component:** custom CSS. **A11y:** "You: 10 of hearts, 6 of clubs, 16. Dealer shows King of spades." Focus moves to Hit (or to Rebet if the round ends immediately).

### MI-5 Dealer peek, hole-card flip and dealer draws
- **Trigger:** peek: dealer upcard is an Ace or a 10-value card, right after the deal. Flip: the player's turn ends with at least one live hand, or a peek finds a dealer blackjack.
- **Feedback:** peek: the hole card's corner tilts (rotateX 0→−12°→0) and the status reads "Dealer checks for blackjack…". Flip: rotateY 180°→0 with `perspective: 900px`, `backface-visibility: hidden` and scale 1→1.04→1. Each draw: wait `--dealer-pause`, then the MI-8 slide. The dealer total updates as each card lands.
- **Timing:** peek `--dealer-pause`; flip `--dur-flip` `--ease-in-out`; result ≤ 150 ms after the last card. If every player hand busted: flip only, no draws.
- **RM:** peek is message only; flip is a 150 ms cross-fade of back to face. **Component:** custom CSS 3D. **A11y:** "Dealer reveals 7 of clubs. Dealer has 17." / "Dealer draws 4 of hearts. Dealer has 21."

### MI-6 Button press
- **Trigger:** pointerdown or keydown on any enabled button. **Feedback:** scale 0.96 plus a glass highlight (Lumi's look); release returns with `--ease-spring`. Hover (fine pointers only): `--dur-fast` highlight.
- **Timing:** `--dur-press`. **RM:** no scale; highlight only. **Component:** custom (Lumi's glass button). **A11y:** visible `:focus-visible` ring; the action fires on click, not on pointerdown.

### MI-7 Disabled action and input lock
- **Rules:** invalid actions stay visible but disabled (stable layout). Rule-based disables (for example Double after 3 cards) use `disabled`. Bankroll-based disables use `aria-disabled="true"` with a reason, so keyboard users can reach the explanation. While a card animates, all actions are locked: the lock is ≤ `--dur-card` and presses are dropped.
- **Feedback:** dimmed (Lumi), `cursor: not-allowed`. A press on an `aria-disabled` control shows the reason as a tooltip for 2 s: "Not enough chips" / "Not enough chips to double" / "Not enough chips to split". No shake, no sound.
- **Timing:** tooltip in `--dur-fast`. **RM:** same. **Component:** custom. **A11y:** reason in `aria-describedby`; `keydown` with `event.repeat` is ignored.

### MI-8 Card hit
- **Trigger:** Hit (H). **Feedback:** one card slides in as in MI-4. The total badge updates on landing with a pop (scale 1→1.08→1). A soft total reads "Soft 17".
- **Timing:** `--dur-card` `--ease-out`; pop `--dur-press`. Exactly 21 auto-stands after landing plus `--dealer-pause`.
- **RM:** fade 150 ms, no pop. **Component:** custom. **A11y:** "You draw 5 of diamonds. 21." First soft total: one-time hint (State table, H3).

### MI-9 Active hand change (splits)
- **Trigger:** a split hand stands, busts, doubles or reaches 21. **Feedback:** the active hand lifts (translateY −4px) and gets Lumi's active ring. Other hands dim to `--dim-inactive`. The status reads "Hand 2 of 3: 18". On narrow screens the active hand scrolls into view (`scrollIntoView({inline:'center'})`).
- **Timing:** `--dur-fast` `--ease-out`, starting after the previous hand's last card lands. **RM:** ring and dim only, no lift, smooth scroll off. **Component:** custom. **A11y:** "Hand 2 of 3: 8 of spades, King of hearts, 18."

### MI-10 Split
- **Trigger:** Split (P). **Rules:** first two cards of equal value; at most 4 hands; bankroll ≥ base bet. Split aces get one card each and auto-stand.
- **Feedback:** the two cards slide apart into two hands. A copy of the bet stack flies from the tray to the new hand (MI-1 fly). Each hand then receives its second card (MI-8), the first hand before the second. Then MI-9 highlights Hand 1.
- **Timing:** separate `--dur-card` `--ease-in-out`; chip fly starts with it; draws follow at `--stagger-deal`. **RM:** cards re-layout with a 150 ms fade. **Component:** custom (FLIP: measure, move, invert). **A11y:** "Split into 2 hands. Hand 1 of 2: 8 of hearts, 3 of clubs, 11." Split aces: "Split aces get one card each."

### MI-11 Double
- **Trigger:** Double (D). **Rules:** first two cards of a hand (also after a split); bankroll ≥ that hand's bet.
- **Feedback:** a matching bet stack flies in beside the original. A "×2" badge pops on the bet. Exactly one card is dealt (MI-8), then the hand auto-stands.
- **Timing:** fly `--dur-card`; the card starts once the fly has landed; stand plus `--dealer-pause`. **RM:** fade-ins only. **Component:** custom. **A11y:** "Double. Bet $50. You draw 9 of clubs. 20."

### MI-12 Bust
- **Trigger:** a hand total goes over 21. **Feedback:** the hand shakes (translateX 0, −4, 4, −4, 4, 0 px), then dims to `--dim-bust` with a "Bust" label. Its chips slide to the dealer side and fade.
- **Timing:** shake 240 ms `--ease-in-out`, starting when the card lands; chips `--dur-card`; the turn moves on after `--dealer-pause`. No haptic.
- **RM:** no shake; dim plus label. **Component:** custom keyframes. **A11y:** "Bust with 24." The label is text, not colour alone.

### MI-13 Blackjack celebration
- **Trigger:** player natural, settled as a win (not a 21 on a split hand). **Feedback:** one larger spark burst around the hand (12 sparks, radius 56 px). Lumi's static outcome glow appears with the banner, and the banner springs in. The glow itself is never animated (Lumi's rule), only the banner's transform and opacity. `navigator.vibrate?.([10,40,10])`. Once per round; no confetti, no sound, no loop.
- **Timing:** burst 600 ms; banner `--dur-result`, ≤ 150 ms after the reveal. **RM:** no burst; banner fade 150 ms. **Component:** ClickSpark (React Bits) with tuned props. **A11y:** see Result announcements.

### MI-14 Win  ·  MI-15 Push  ·  MI-16 Lose
- **Win:** the hand gets Lumi's static win glow. A payout stack pops in beside the bet (scale 0.6→1 `--ease-spring`), then both stacks slide toward the bankroll. Banner springs in (scale 0.96→1, rise 8 px). `vibrate?.(10)`.
- **Push:** neutral banner fades in `--dur-fast`; the bet stack slides to the bankroll. No glow.
- **Lose:** neutral banner fades in `--dur-fast` (no scale, no shake, no red flash); the hand dims to `--dim-inactive`; chips slide to the dealer side and fade.
- **Timing:** banner `--dur-result` (win) / `--dur-fast` (push, lose); chip slide starts 300 ms after the banner, `--dur-card`. Losses resolve **faster** than wins, but are shown just as clearly.
- **RM:** banners fade 150 ms; chips simply disappear. **Component:** AnimatedContent / FadeContent (React Bits) pattern, recreated without GSAP. **A11y:** banner text always includes the word (Win / Push / Bust / Dealer wins) and the net amount.

### MI-17 Bankroll count and delta pill
- **Trigger:** settlement. **Feedback:** the bankroll counts to its new value. A delta pill ("+$25", "−$25"; none on a push) appears next to the bankroll, rises 8 px and fades out. Losses get the pill too (honest net).
- **Timing:** count `--dur-result` easeOutCubic, starting with the chip slide; pill holds 1200 ms then fades `--dur-fast`. **RM:** instant value; the pill shows without the rise. **Component:** CountUp (recreated). **A11y:** included in the result announcement.

### MI-18 Rebet and New bet
- **Trigger:** "Rebet $25 & deal" (Enter/Space) or "New bet" (N), or a chip tap/1–4 in Result state.
- **Rules:** rebet uses the **base** bet of the last round (never the doubled or split total). It is hidden if the base bet > bankroll, leaving only "New bet". New bet clears the table and enters Betting with $0. A chip tap clears the table and starts the bet with that chip.
- **Feedback:** the table clears (`--dur-fast` fade), then MI-1 (one ghost stack for rebet), then MI-4. **RM:** fades only. **A11y:** focus starts on Rebet in Result state, otherwise on New bet.

### MI-19 Offline-deck toast
- **Trigger:** the API fails, or takes > 2.5 s, at start or mid-round; the local shoe takes over. **Rules:** once per session; the round continues without interruption.
- **Feedback:** glass toast, placed by Lumi (top centre); it must never cover the cards or the action buttons. Title "Playing with an offline deck", body "Cards are shuffled on your device. Everything else works the same." Close button "Dismiss".
- **Timing:** in `--dur-fast` `--ease-out` (slides 8 px down from its edge); auto-dismiss after `--dur-toast` (paused on hover/focus); out `--dur-fast`. **RM:** fade only. **Component:** Sonner-style toast (21st.dev), recreated. **A11y:** `role="status"`; Esc dismisses it; it never takes focus.

### MI-20 Out of chips and reset
- **Trigger:** after settlement, bankroll < $5 (the smallest chip) and no bet. **Feedback:** a calm panel replaces the chip tray (not a modal). Title "Out of chips". Body "That's this bankroll done. It's play money, so you can start fresh whenever you like." If $0 < bankroll < $5, add "You have $2.50 left, less than the smallest chip." Button "Reset to $1,000".
- **Reset:** instant and free. The bankroll counts 0→1,000 over `--dur-result`, the panel fades out, the status reads "Fresh bankroll · $1,000. Tap chips to place a bet". No timers, ads, streaks or "try again?" nudges.
- **Help-panel reset** (any betting/result state): inline confirm "Start over with $1,000? Your current $X will be replaced." [Reset] [Cancel]. Disabled mid-round with "Finish this round first".
- **RM:** instant value, 150 ms fade. **A11y:** focus moves to Reset; "Out of chips. Reset to $1,000 is available." then "Bankroll reset to $1,000." Focus then moves to the $25 chip.

### MI-21 Welcome card and Welcome back
- **First visit** (`bj.seenWelcome` unset): a non-modal glass card in the bet area, fading in and rising 8 px `--dur-result` 200 ms after first paint. Title "Welcome to Blackjackism". Body "Get as close to 21 as you can without going over. Beat the dealer. Play money only." Buttons "Show me the rules" (opens MI-22) and "I know how to play". Dismissed (and the flag set) by either button, by Esc, or by the first chip tap. Chips stay usable throughout.
- **Return visit:** no card; the status line reads "Welcome back · Bankroll $1,240" until the first chip tap.
- **RM:** 150 ms fade. **A11y:** `role="region"` `aria-label="Welcome"`, first in tab order; it doesn't steal focus.

### MI-22 Help panel (?)
- **Trigger:** "?" button (always visible in the header) or the ? key. **Feedback:** a side sheet slides in from the right (a bottom sheet under 640 px wide) over a dimmed backdrop. Sections: How to win · Card values · Your moves (Hit / Stand / Double / Split, one line each) · Payouts (Blackjack 3:2, Win 1:1, Push returns your bet) · House rules ("6 decks. Dealer stands on all 17s. Double after split allowed. Up to 4 hands. No insurance or surrender.") · Keyboard shortcuts · Settings: Fast play switch, "Show tips again" (clears the hint flags and the welcome flag), Reset bankroll (MI-20). Footer "Play money only. No real money, prizes or purchases."
- **Timing:** in `--dur-card` `--ease-out`; out `--dur-fast`. **RM:** fade 150 ms. **A11y:** `role="dialog"` `aria-modal="true"`, labelled "How to play". Focus is trapped; Esc, the close button and the backdrop all close it; focus returns to "?". Game shortcuts are off while it is open.

### MI-23 Fast play toggle
- **Trigger:** switch in the header (also in help). **Rules:** sets `data-fast-play="true"` on `<html>` (halves every duration except the toast); persisted in `bj.fastPlay`; usable any time and takes effect from the next animation. **A11y:** `role="switch"` `aria-checked`, label "Fast play".

### MI-24 Shuffle moment
- **Trigger:** Deal pressed while the shoe is below 78 cards, or the API deck has expired (a new shoe is created silently).
- **Feedback:** the status reads "Shuffling the shoe…". The shoe riffles: three stacked backs offset ±6px, twice. Then MI-4 runs.
- **Timing:** 600 ms minimum (so it can be read), API-bound with a 2.5 s cap, then MI-19. Fast play 300 ms. **RM:** message only, 400 ms. **A11y:** "Shuffling the shoe."

## 3. States
The status line sits above the action bar. Actions not listed for a state are disabled. Help (?) and Fast play are always enabled except where noted.

| State | Message (exact) | Enabled controls | Emphasis | Screen-reader announcement |
|---|---|---|---|---|
| Betting, no bet | "Tap chips to place a bet" (return visit: "Welcome back · Bankroll $1,240") | chips ≤ bankroll | chip tray | "Bankroll $1,000. Tap chips to place a bet." |
| Betting, bet placed | "Bet $25 · Deal when ready" | chips, Clear, Deal | Deal is primary | "Bet $25. Bankroll $975." (debounced) |
| Shuffling | "Shuffling the shoe…" | none | shoe | "Shuffling the shoe." |
| Dealing | "Dealing…" (only if the API takes > 300 ms) | none | cards | (deal announcement, MI-4) |
| Dealer peek | "Dealer checks for blackjack…" | none | hole card | "Dealer checks for blackjack." |
| Player turn | "Your move: 15" / "Your move: soft 17" | Hit, Stand, + Double / Split when valid | active hand | (comes with the card announcement) |
| Player turn, split | "Hand 2 of 3: 18" | as above, for the active hand | active ring | "Hand 2 of 3: …, 18." |
| Dealer turn | "Dealer plays…" | none (help only) | dealer hand | MI-5 strings |
| Blackjack | "Blackjack! +$37.50" | Rebet & deal, New bet, chips | glow + burst | "Blackjack! You win $37.50. Bankroll $1,037.50." |
| Win | "You win +$25" (dealer bust: "Dealer busts · +$25") | same | win glow | "You win $25. Bankroll $1,025." |
| Push | "Push, bet returned" | same | none | "Push. Bet returned. Bankroll $1,000." |
| Lose | "Dealer wins · −$25" (dealer natural: "Dealer blackjack · −$25") | same | hand dims | "Dealer wins. You lose $25. Bankroll $975." |
| Bust | "Bust · −$25" | same | shake, dim | "Bust. You lose $25. Bankroll $975." |
| Split results | per-hand labels "Win +$25" / "Push" / "Bust −$25" / "Lose −$25"; status "2 hands · Net +$25" (or "Net $0") | same | each hand labelled | "Hand 1: win, plus $25. Hand 2: bust, minus $25. Net $0. Bankroll $1,000." |
| Out of chips | "Out of chips" (panel, MI-20) | Reset to $1,000, help | panel | "Out of chips. Reset to $1,000 is available." |

Doubled results use the doubled amount ("You win +$50"). **One-time hints** (second line of the status, removed on the next action, flags `bj.hint.double`, `bj.hint.split`, `bj.hint.soft`):
H1 "Tip: Double = double your bet, take one card, then stand." · H2 "Tip: Split = turn a pair into two hands, each with its own bet." · H3 "Tip: Soft = an ace counting as 11. One more card can't bust it."

## 4. Error and empty states
| Situation | Player sees | Behaviour |
|---|---|---|
| API unreachable at start | Table loads normally; MI-19 toast on the first deal | Local shoe; console.warn details |
| API fails mid-round | Round continues; MI-19 toast (if not already shown) | Seamless switch to the local shoe |
| Card image fails | Clean drawn face (rank + suit glyph), same size | `onError` swaps to the drawn face; no toast |
| Deck expired | "Shuffling the shoe…" | New shoe created silently (MI-24) |
| No bet placed | Deal disabled; "Tap chips to place a bet" | — |
| Chip > bankroll | Chip `aria-disabled`; "Not enough chips" on press | MI-7 |
| Can't afford Double/Split | Disabled with reason | MI-7 |
| Bankroll < $5 | MI-20 panel | Free reset |
| Storage blocked | Nothing; play works | Bankroll not remembered; no message |
Never show raw errors, codes or stack traces to players.

## 5. Keyboard map
| Key | Action | When |
|---|---|---|
| 1 / 2 / 3 / 4 | Add $5 / $25 / $100 / $500 chip | Betting, Result |
| Backspace / Delete | Clear bet | Betting with bet > 0 |
| Enter / Space | Deal; in Result: Rebet & deal | Focus not on a button, link or input (otherwise it activates the focused control) |
| N | New bet | Result |
| H / S / D / P | Hit / Stand / Double / Split | Player turn, when valid |
| ? | Open help | Any time |
| Esc | Close help / dismiss welcome card / dismiss toast | When open |
Ignore keys with Ctrl/Meta/Alt held, `event.repeat`, keys while help is open (except Esc), and keys during an input lock.
Tab order: header (? , Fast play) → welcome card → chips → Clear → Deal/Rebet/New bet → Hit, Stand, Double, Split.
On fine-pointer devices, buttons show their key as a small keycap (Lumi styles it).

## 6. Screen-reader rules
- One visually hidden polite live region (`aria-live="polite"` `aria-atomic="true"`). Empty it, then set the new text, so repeated strings are still spoken.
- Card accessible name: "{Rank} of {suit}" (Ace, 2–10, Jack, Queen, King; hearts, diamonds, clubs, spades). Hole card: "face-down card".
- Each hand is a group labelled "Your hand, 16" / "Dealer's hand, showing King" / "Hand 2 of 3, 18".
- Strings not listed above: "Bet cleared. Bankroll $1,000." · "Bust with 24." · "Dealer busts with 26." · "Split aces get one card each." · "Bankroll reset to $1,000."
