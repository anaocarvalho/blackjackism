# Component list: Blackjackism (first draft)

Agreed between Lumi (UI, looks) and Kai (UX, behaviour). Each owner edits only their own section.

## Visual components
_Owned by Lumi (ui-designer). To be filled in by Lumi._

## Interaction components
_Owned by Kai (ux-designer)._ All are **free** and **recreated by hand** (the build container can't
reach the React Bits or 21st.dev installers). **No new dependencies:** no GSAP, no motion/framer-motion,
no sonner package. Put them in `src/components/ui/`. Timings use the tokens in
[micro-interactions.md §1](micro-interactions.md); every component must honour `--speed` and reduced motion.

| # | Component | Source (reference) | Free / paid | Deps in original → in our build | Implements | Spec for Riley | Reduced motion |
|---|---|---|---|---|---|---|---|
| IC-1 | **CountUp** | React Bits CountUp, https://reactbits.dev/text-animations/count-up | Free | motion → **none** (rAF) | MI-2, MI-17, MI-20 | Props `value`, `duration` (ms), `format`. Each frame: `from + (to−from)·(1−(1−t)^3)` (easeOutCubic). A new `value` mid-count restarts from the displayed value. Formats with `Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})`, dropping `.00`. Uses `font-variant-numeric: tabular-nums` so digits don't jitter. Output is `aria-hidden` while counting. | Sets the value instantly |
| IC-2 | **ClickSpark** | React Bits ClickSpark, https://reactbits.dev/animations/click-spark | Free | none (canvas) → **none** (CSS spans) | MI-1, MI-13 | Wraps a target; on activation spawns N absolutely positioned 2 px × `size` lines, rotated `i·360/N`, animating `translate` outward by `radius` and `scaleX 1→0`, plus opacity, using `--ease-out`. Chip preset: N=6, size 8 px, radius 18 px, 320 ms. Blackjack preset: N=12, size 12 px, radius 56 px, 600 ms, fired once from the hand's centre. Colour comes from Lumi's token. Removes its own nodes on `animationend`. `pointer-events:none`. | Renders nothing |
| IC-3 | **Toast** | 21st.dev Sonner (shadcn), https://21st.dev/shadcn/sonner | Free (MIT) | sonner → **none** | MI-19 | A single toast slot, at most 1 visible, with a once-per-session guard (`sessionStorage`, falling back to memory). `role="status"`, title + body + "Dismiss" button. Auto-dismiss after 5000 ms, paused on hover/focus-within; Esc closes it; it never takes focus. Enter/exit: opacity plus 8 px translate, `--dur-fast`, `--ease-out`. | Opacity only |
| IC-4 | **Reveal** (banner/panel enter) | React Bits AnimatedContent / FadeContent, https://reactbits.dev/animations/animated-content | Free | gsap → **none** (CSS) | MI-13–16, MI-20, MI-21 | Mount-triggered (not scroll-triggered). Props `variant: 'spring'|'calm'`. spring: opacity 0→1, `translateY(8px)→0`, `scale(.96)→1`, `--dur-result` `--ease-spring`. calm: opacity only, `--dur-fast` `--ease-out`. Optional `delay`. | 150 ms opacity |
| IC-5 | **FlipCard** | Custom | — | none | MI-4, MI-5 | Two faces in an inner element with `transform-style: preserve-3d`; the parent has `perspective: 900px`; faces use `backface-visibility: hidden`. Prop `faceUp` toggles `rotateY(180deg)→0` over `--dur-flip` `--ease-in-out`. `peek()` runs a rotateX tilt. Image `onError` falls back to a drawn face. Accessible name from the card ("face-down card" while hidden). | 150 ms cross-fade |
| IC-6 | **DealSlide** | Custom (FLIP) | — | none | MI-4, MI-8, MI-10 | On mount, measure the shoe rect and card rect, start at the shoe delta with `rotate(-6deg)` and opacity 0, then transition to identity over `--dur-card` `--ease-out`. The parent schedules `delay = index·--stagger-deal` and fires `onLanded` (`transitionend` with a timeout fallback) to release the input lock and update totals. | 150 ms fade |
| IC-7 | **ChipFly** | Custom (FLIP ghost) | — | none | MI-1, MI-3, MI-10, MI-11, MI-14–16, MI-18 | A portal ghost chip moves from source rect to target rect: `--dur-card` `--ease-out`, mid-arc lift `--lift-chip`, landing `--ease-spring` pop on the target stack. Settlement chips fly to the bankroll or the dealer and fade out. Several flights may run at once. | No ghost; target fades in |
| IC-8 | **Shake** | Custom keyframes | — | none | MI-12 | `@keyframes bj-shake {0%,100%{transform:none}20%,60%{transform:translateX(calc(-1*var(--shake-dist)))}40%,80%{transform:translateX(var(--shake-dist))}}`, 240 ms, once. | `--shake-dist: 0` (none) |
| IC-9 | **LiveAnnouncer** | Custom | — | none | §6 | A single visually hidden `aria-live="polite" aria-atomic="true"` node, exposed through `announce(text, {debounce})`. Clears, then sets on the next frame. | n/a |
| IC-10 | **useHotkeys** | Custom hook | — | none | §5 | Attaches one `keydown` listener to the window and follows the §5 ignore rules. The handler gets the current game state and calls only enabled actions. | n/a |
| IC-11 | **Hint line** | Custom | — | none | §3 hints H1–H3 | Second status line. Shows each hint once (localStorage flag), clears on the next action, and is reset by "Show tips again". | Static |

Haptics: `navigator.vibrate?.(…)` behind a feature check, only on chip tap, win and blackjack. Never required.
