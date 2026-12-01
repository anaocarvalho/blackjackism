# Blackjackism UI style guide (first draft) by Lumi

Dark, Apple-style frosted glass over a slow green-teal aurora felt. Cards are solid paper; everything else is glass.
Motion (durations, easings, what animates when) belongs to Kai: use his `--motion-*` tokens and don't define any here.
Components use these tokens only, never raw values. File: `src/styles/tokens.css`; mirror the tokens in `tailwind.config.js` `theme.extend`.

## 1. Tokens (paste as-is)
```css
:root {
  /* Felt + aurora (layer 0). Worst-case pixel behind any glass is relative luminance <= 0.135 (~#0f7464). */
  --felt-center: #0d4a37; --felt-mid: #0b3d2e; --felt-edge: #06241b;
  --aurora-teal: rgba(20,184,166,0.22); --aurora-emerald: rgba(16,185,129,0.18); --aurora-indigo: rgba(79,70,229,0.18);
  /* Glass fills: dark-tinted glass, so white text stays legible */
  --glass-1: rgba(10,26,24,0.28);   /* table panel */
  --glass-2: rgba(12,28,26,0.42);   /* controls: dock, buttons, badges */
  --glass-3: rgba(10,22,22,0.62);   /* overlays: result banner, toast */
  --glass-lite: rgba(10,26,24,0.55);/* NO blur: header bar, footer pill */
  --glass-inset: rgba(8,20,18,0.30);/* NO blur: hands, badges inside a blurred panel */
  --glass-sheen: linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%);
  --glass-border: rgba(255,255,255,0.18); --glass-border-strong: rgba(255,255,255,0.28);
  --glass-highlight: rgba(255,255,255,0.40);
  --glass-blur: 20px; --glass-blur-strong: 24px; --glass-blur-overlay: 28px; --glass-saturate: 170%;
  /* Opaque equivalents (fallbacks, reduced transparency) */
  --solid-1: #0d2a24; --solid-2: #0a201b; --solid-3: #071815;
  /* Shadows */
  --shadow-soft: 0 8px 32px rgba(0,0,0,0.28); --shadow-overlay: 0 16px 48px rgba(0,0,0,0.45);
  --shadow-card: 0 1px 1px rgba(0,0,0,0.25), 0 4px 12px rgba(0,0,0,0.35);
  --shadow-chip: 0 2px 0 rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.35);
  /* Radii */
  --radius-panel: 24px; --radius-overlay: 20px; --radius-control: 14px; --radius-card: 8px; --radius-card-sm: 6px; --radius-pill: 999px;
  /* Text */
  --text-primary: rgba(255,255,255,0.96); --text-secondary: rgba(255,255,255,0.76); --text-disabled: rgba(255,255,255,0.42);
  /* Outcomes: solid fills (with ink text) and light text tints (on glass) */
  --win: #34d399; --win-text: #6ee7b7; --win-ink: #04241a;
  --lose: #f87171; --lose-text: #fca5a5; --lose-ink: #1a0606;
  --push: #fbbf24; --push-text: #fcd34d; --push-ink: #2a1a00;
  --blackjack: #fde68a; --blackjack-ink: #2a1a00;
  /* Accent (primary button, active hand, focus glow) */
  --accent: #2dd4bf; --accent-hi: #5eead4; --accent-ink: #042f2e; --accent-glow: rgba(45,212,191,0.35);
  --focus-ring: #ffffff;
  /* Chips */
  --chip-5: #ef4444; --chip-25: #22c55e; --chip-100: #111827; --chip-500: #8b5cf6;
  --chip-stripe: #f8fafc; --chip-inlay: #f8fafc; --chip-ink: #111827;
  /* Cards */
  --card-face: #ffffff; --card-edge: rgba(0,0,0,0.12);
  --card-back-1: #0f766e; --card-back-2: #0b3d2e; --card-w: 96px; --card-h: 134px; --card-overlap: -58px;
  /* Type */
  --font-ui: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif;
  --fs-xs: 12px; --fs-sm: 13px; --fs-base: 15px; --fs-md: 17px; --fs-lg: 22px; --fs-xl: 28px;
  /* Space */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-6: 24px; --space-8: 32px;
  --chip-size: 56px; --btn-h: 52px; --gutter: 32px;
}
@media (max-width: 1024px) { :root { --card-w: 80px; --card-h: 112px; --card-overlap: -48px; --gutter: 24px; } }
@media (max-width: 639px)  { :root { --card-w: 64px; --card-h: 90px; --card-overlap: -38px; --chip-size: 48px; --gutter: 16px; } }
```
Type rules: 1.25 line-height for UI and 1.15 for numbers ≥22px. Every money and count value uses `font-variant-numeric: tabular-nums`. Weights: 400, 600, 700 only.

## 2. Glass recipe and classes (paste as-is)
```css
.glass, .glass-strong, .glass-overlay {
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow-soft);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
}
.glass        { background: var(--glass-sheen), var(--glass-1); border-radius: var(--radius-panel); }
.glass-strong { background: var(--glass-sheen), var(--glass-2); border-radius: var(--radius-panel); border-color: var(--glass-border-strong);
  -webkit-backdrop-filter: blur(var(--glass-blur-strong)) saturate(var(--glass-saturate)); backdrop-filter: blur(var(--glass-blur-strong)) saturate(var(--glass-saturate)); }
.glass-overlay { background: var(--glass-sheen), var(--glass-3); border-radius: var(--radius-overlay); border-color: var(--glass-border-strong);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow-overlay);
  -webkit-backdrop-filter: blur(var(--glass-blur-overlay)) saturate(var(--glass-saturate)); backdrop-filter: blur(var(--glass-blur-overlay)) saturate(var(--glass-saturate)); }
/* No-blur glass: for surfaces on the background that don't need blur, or that sit inside a blurred panel */
.glass-lite  { background: var(--glass-sheen), var(--glass-lite); border: 1px solid var(--glass-border); box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow-soft); }
.glass-inset { background: var(--glass-inset); border: 1px solid rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 rgba(255,255,255,0.12); }

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgba(10,30,26,0.80); } .glass-strong { background: rgba(10,26,22,0.88); } .glass-overlay { background: rgba(8,20,18,0.92); }
}
@media (prefers-reduced-transparency: reduce) {
  .glass, .glass-strong, .glass-overlay, .glass-lite, .glass-inset { -webkit-backdrop-filter: none; backdrop-filter: none; }
  .glass, .glass-inset { background: var(--solid-1); } .glass-strong, .glass-lite { background: var(--solid-2); } .glass-overlay { background: var(--solid-3); }
}
@media (prefers-contrast: more) {
  :root { --glass-border: rgba(255,255,255,0.70); --glass-border-strong: rgba(255,255,255,0.85); --text-secondary: var(--text-primary); }
  .glass, .glass-strong, .glass-overlay, .glass-lite { background: var(--solid-2); }
}
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; box-shadow: 0 0 0 6px rgba(0,0,0,0.55); }
```
**Depth layers:** 0 aurora felt (never holds text). 1 `.glass` table panel. 2 `.glass-strong` control dock. 3 `.glass-overlay` banner and toast. `.glass-lite` is used for the header and footer. `.glass-inset` is used for hands and badges inside the panel and dock.
**Glows** (active hand, win, blackjack) go on an `::after` with `inset: 0; border-radius: inherit; pointer-events: none` that carries the glow `box-shadow`, so Kai can animate its `opacity` only.
**Blur budget:** at most 4 blurred surfaces on screen: table panel, dock, result banner, toast. Nothing else gets `backdrop-filter`. Never animate blur, box-shadow or background. Animate only `transform`/`opacity`.

## 3. Contrast (checked against worst-case background L=0.135, text over sheen top)
| Surface | Primary text 0.96 | Secondary 0.76 | Notes |
|---|---|---|---|
| `.glass` (table) | 6.2:1 | ~4.2:1 (fails) | Use **primary text only** on the table panel |
| `.glass-strong` | 7.1:1 | 5.2:1 | |
| `.glass-overlay` | 9.3:1 | 6.7:1 | win-text 6.5, lose-text 5.3, push-text 6.9, blackjack 8.0 |
| `.glass-lite` | 8.3:1 | 5.9:1 | push-text (offline) 5.3 on glass-strong and higher here |
| Solid badges | win/win-ink 8.5, lose/lose-ink 7.1, push/push-ink 10.1, blackjack/ink 13.5 | | |
| Primary button | accent/accent-ink 8.8:1 | | |
| Chip inlay | chip-ink on chip-inlay ≈ 16:1 | | |
| Focus ring | white vs glass-strong 7.6:1 | | |

Never put outcome colours on glass as small text. Use the `*-text` tints, or solid fills with `*-ink`. Every outcome also carries a word and an icon.

## 4. Background: Aurora felt (CSS recreation of React Bits "Aurora")
`<div class="aurora" aria-hidden="true">` with three `<span>` children: `position: fixed; inset: 0; z-index: -1; overflow: hidden;`
`background: radial-gradient(120% 80% at 50% 40%, var(--felt-center) 0%, var(--felt-mid) 45%, var(--felt-edge) 100%)`.
Each span is `position: absolute; width: 70vmax; height: 70vmax; border-radius: 50%; will-change: transform;` with `background: radial-gradient(circle, <colour> 0%, transparent 65%)`. Do **not** use `filter: blur`.
- Span 1 teal: top -20vmax, left -15vmax. Span 2 emerald: bottom -25vmax, right -20vmax. Span 3 indigo: top 30%, left 40%.
- Drift keyframes go on `transform` only (translate up to ±12vmax, rotate up to 20deg), 40s, 52s and 64s, `alternate infinite`. The exact easing is Kai's call.
- Phone (<640px): hide span 3 and slow the cycles 1.5x. Add `.aurora.is-paused span { animation-play-state: paused; }` while `document.hidden`. With reduced motion, keep the spans static.

## 5. Elements
**Card (face):** `width: var(--card-w); height: var(--card-h); background: var(--card-face); border-radius: var(--radius-card)` (use `--radius-card-sm` under 640px). Add `border: 1px solid var(--card-edge); box-shadow: var(--shadow-card); overflow: hidden`. The `<img>` uses the API SVG (`images.svg`, PNG fallback) with `width: 100%; height: 100%; object-fit: contain; display: block`. The alt text is the card name ("Six of hearts"). Hand fan: cards in a row, each after the first gets `margin-left: var(--card-overlap)`, and later cards stack on top.
**Card back (hole card):** custom, not the API `back.png`. Same box as the face, with a 4px white inner margin (`padding: 4px; background: var(--card-face)`). The inner div has `border-radius: 5px` and `background: repeating-linear-gradient(45deg, rgba(255,255,255,0.10) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.10) 0 2px, transparent 2px 8px), linear-gradient(135deg, var(--card-back-1), var(--card-back-2))`. In the centre is a diamond 30% of card width: `transform: rotate(45deg); border: 1.5px solid rgba(255,255,255,0.55); border-radius: 3px`. The alt text is "Face-down card".
**Empty card slot (loading/first load):** card-sized box with `border: 1.5px dashed rgba(255,255,255,0.22); border-radius: var(--radius-card)` and no fill.
**Total badge:** `.glass-inset`, `border-radius: var(--radius-pill); height: 28px; padding: 0 12px; font: 600 var(--fs-base) var(--font-ui)`, tabular, primary text. Centred 8px under the fan. Text: "17", "Soft 17", or "21" (copy is Kai's).
States: **Bust** uses solid `--lose` with `--lose-ink` text "Bust 24" and a ✕ icon. **Blackjack** uses solid `--blackjack` with `--blackjack-ink` text "Blackjack" and a ★ icon. Dealer with hole card hidden shows "7 + ?".
**Hand container:** `.glass-inset`, `border-radius: 18px; padding: 12px 12px 10px`. It holds the fan, the badge, and a bet chip label above the fan ("$25", `--fs-sm` 600). With split, it also gets a "Hand 1" label (`--fs-xs` 600, uppercase, letter-spacing 0.06em).
**Active hand:** `border: 1.5px solid rgba(255,255,255,0.65); box-shadow: 0 0 0 4px var(--accent-glow), 0 0 24px var(--accent-glow);` plus a 6px `--accent` dot before the label (not colour alone: the dot appears only on the active hand, and the label uses Kai's "Hand 2 of 3"). **Inactive hands:** `opacity: var(--dim-inactive)`; bust hands `var(--dim-bust)` (Kai's tokens). A finished hand gets a solid result pill (Win/Lose/Push/Bust/Blackjack + amount) in place of the label.
**Chips:** circle `var(--chip-size)`, `box-shadow: var(--shadow-chip)`, `border: 1px solid rgba(255,255,255,0.35)` (keeps the $100 black chip visible).
- The face uses `background: repeating-conic-gradient(var(--chip-X) 0 33.75deg, var(--chip-stripe) 33.75deg 45deg)` for 8 edge stripes.
- Inner ring: `::before` at `inset: 18%`, `border-radius: 50%`, `background: var(--chip-X)`, `border: 2px dashed rgba(255,255,255,0.55)`.
- Inlay: centred label at 58% diameter, `border-radius: 50%`, `background: var(--chip-inlay)`, `color: var(--chip-ink)`, `font: 700 13px/1` ("$500" fits at 48px). The label is a `<button aria-label="Add $25 chip">`.
- **Hover:** `transform: translateY(-2px)`. **Disabled (unaffordable):** `opacity: 0.38; filter: saturate(0.3); cursor: not-allowed`, and it stays in place.
**Action buttons (Hit, Stand, Double, Split):** `height: var(--btn-h); min-width: 44px; border-radius: var(--radius-control)`, `background: var(--glass-sheen), var(--glass-inset)`, `border: 1px solid var(--glass-border-strong)`, `box-shadow: inset 0 1px 0 var(--glass-highlight)`, `font: 600 var(--fs-base)`, primary text.
- Each label has a 16px leading icon: + Hit, ✋ Stand, ×2 Double, ⇆ Split (inline SVG, 1.75px stroke).
- **Hover:** background adds `rgba(255,255,255,0.08)`. **Pressed:** `transform: scale(0.97)`.
- **Disabled:** `background: rgba(12,28,26,0.30); border-color: rgba(255,255,255,0.10); box-shadow: none; color: var(--text-disabled); cursor: not-allowed`. Disabled buttons stay in place and keep their width.
- **Primary (Deal, Rebet, New bankroll):** `background: linear-gradient(180deg, var(--accent-hi), var(--accent)); color: var(--accent-ink); border-color: rgba(255,255,255,0.45); font-weight: 700`. **Ghost (Clear bet):** transparent, border `--glass-border`, primary text.
**Bankroll pill:** in the header, `border-radius: var(--radius-pill); height: 40px; padding: 0 14px; background: var(--glass-inset)`. It shows a "Bankroll" label (`--fs-xs` 600, uppercase, secondary) and the amount "$1,000.00" (`--fs-md` 700, tabular, primary).
**Shoe indicator:** pill, `height: 32px; padding: 0 12px`, `--fs-sm` 600, primary text, with a 14px card-stack icon. Desktop text: "6-deck shoe · 241 cards". Phone: icon + "241", with `aria-label` holding the full text. While shuffling it reads "Shuffling…". **Offline:** adds an 8px `--push` dot and "offline deck" in `--push-text`.
**Result banner:** `.glass-overlay`, centred in the banner slot, `min-width: 240px; padding: 14px 24px; display: flex; gap: 14px; align-items: center`.
- Icon disc is 36px, solid outcome colour with an ink glyph: ✓ win, ★ blackjack, ✕ lose/bust, = push.
- Headline: `700 var(--fs-xl)/1.15`. Words and amounts follow Kai's copy ("You win", "Blackjack!", "Dealer wins", "Bust", "Push"; "+$25", "−$25", "+$37.50", "2 hands · Net +$25").
- **Win and Blackjack:** headline in `--win-text` / `--blackjack`. Add a static glow, never animated: `box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow-overlay), 0 0 0 1px rgba(52,211,153,0.5), 0 0 40px rgba(52,211,153,0.3)`. Blackjack uses `rgba(253,230,138,…)` with the same alphas.
- **Lose, Bust and Push:** neutral, with headline in primary and no glow. The icon disc alone carries the colour (Kai: calm losses, no red flash).
- Second line: amount, `600 var(--fs-md)`, primary, tabular.
- Optional "Blackjack!" sheen: the React Bits Shiny Text look (see `component-list.md`).
**Out-of-chips panel** (replaces the chip tray inside the dock, not a banner): no extra surface. Title `700 var(--fs-lg)` primary. Body `--fs-base` secondary, max 44ch. Then a full-width primary button "Reset to $1,000".
**Toast:** `.glass-overlay`, `border-radius: 16px; max-width: 360px; padding: 12px 16px`. It sits fixed, bottom centre, 12px above the dock's top edge, never over cards. Layout: 20px icon (warning = `--push`), title `600 var(--fs-base)` primary, body `--fs-sm` secondary, and a "Dismiss" ghost button with 44px min height.
**Header bar:** `.glass-lite`, `border-radius: 20px; height: 60px` (52 on phone), `padding: 0 12px 0 20px`, `display: flex; align-items: center; justify-content: space-between`. Wordmark "Blackjackism" is `700 var(--fs-lg)`, letter-spacing -0.01em (`--fs-md` on phone). Right side: shoe indicator then bankroll pill, gap 8px.
**Footer:** `.glass-lite` pill, centred, `--fs-xs` secondary: "Play money only. No real money, prizes or purchases."
**Status line** (Kai's messages): the top row of the dock, centred. Line 1 is `600 var(--fs-base)` primary; the hint line is `--fs-sm` secondary, max 2 lines.
**Help "?" button and Fast play switch** (header, before the shoe pill):
- "?" is a 36px circle (44px hit area via padding), `.glass-inset`, `700 var(--fs-md)`.
- Switch: track 44×26 radius 999, off `rgba(255,255,255,0.16)`, on `--accent`. Thumb 22px `#fff` with `--shadow-card`. Label "Fast play" `--fs-sm` primary, hidden under 640px (`aria-label` stays).
**Help sheet:** `.glass-overlay`, right side, `width: min(420px, 100vw)`, full height, radius 20px on the left corners. Under 640px it becomes a bottom sheet with `max-height: 85dvh` and radius 20px on the top corners. Backdrop `rgba(0,0,0,0.45)` with no blur. Headings `600 var(--fs-md)`, body `--fs-base` secondary, 24px padding.
**Welcome card:** `.glass-strong`, radius 20px, padding 20px, sitting just above the dock. Title `700 var(--fs-lg)`, body `--fs-base` secondary. Buttons: one primary, one ghost.
**Keycap** (fine pointers only): `min-width: 18px; height: 18px; padding: 0 5px; border-radius: 5px; border: 1px solid rgba(255,255,255,0.35); font: 600 11px/16px var(--font-ui); color: var(--text-secondary)`. It sits 8px right of the button label and is hidden in primary-coloured buttons.
**Tooltip (disabled reason):** `background: var(--solid-3); border: 1px solid var(--glass-border-strong); border-radius: 10px; padding: 6px 10px; --fs-sm` primary, 8px above the control. No blur.
**Bet stack** (bet spot, above the player hand): 28px mini chips (same recipe; inlay label hidden), each 4px higher than the one below, max 5 shown. Total label `700 var(--fs-sm)` right of the stack. Double adds a ×2 badge: solid `--accent`, `--accent-ink`, 20px high pill.
**Bankroll delta pill:** 24px high pill right of the bankroll, `700 var(--fs-sm)`. Gains: solid `--win` / `--win-ink`. Losses: `--glass-inset` with `--lose-text`.
**Drawn card face (image failed):** the card box in white, rank `700` at 22% of card width in the top-left (8% inset), and a centre suit glyph at 40% width. Hearts and diamonds use `#c81e1e`; clubs and spades use `#111827`.

## 6. Layout
**Shell:** `min-height: 100dvh`, `padding: calc(env(safe-area-inset-top) + 12px) calc(env(safe-area-inset-right) + var(--gutter)) calc(env(safe-area-inset-bottom) + 12px) calc(env(safe-area-inset-left) + var(--gutter))`. Content column `max-width: 1100px; margin: 0 auto`. No horizontal page scroll at any width.
**Table panel** (`.glass`): grid rows = dealer zone / banner slot / player zone. Each zone has a centred primary label ("Dealer", "You"; `--fs-xs` 600 uppercase, 0.08em). The banner slot keeps a **fixed height** so nothing jumps when the banner appears.

| | 1280px desktop | 390px phone |
|---|---|---|
| Header | 60px, 24px below it | 52px, 12px below it |
| Table panel | padding 32px; dealer min-h 220; banner slot 88; player min-h 240 | padding 16px, radius 20px; dealer min-h 150; banner slot 72; player min-h 170 |
| Cards | 96×134, overlap -58 | 64×90, overlap -38; 3+ split hands: 52×72, overlap -32 |
| Split hands | flex row, centred, gap 24px, up to 4 fit | 2 hands side by side (gap 12); 3–4 scroll horizontally, `scroll-snap-type: x mandatory`, hand min-width 120px |
| Dock (`.glass-strong`) | in flow, 24px below table, `max-width: 640px; margin: 0 auto; padding: 16px` | `position: fixed; left/right: 12px; bottom: calc(env(safe-area-inset-bottom) + 12px); padding: 12px`; page gets matching bottom padding |
| Dock, betting | one row: chips (56px, gap 14) · bet total · Clear · Deal | row 1: 4 chips (48px, gap 12) centred; row 2: "Bet $25" (`--fs-md` 700) left, Clear + Deal right |
| Dock, playing | 4 action buttons, 120px wide, gap 12, centred | 4 buttons, `grid-template-columns: repeat(4,1fr); gap: 8px` |
| Footer | 24px below dock | above the dock spacer |
Tablet (640–1024): phone structure, desktop dock in flow, cards 80×112.

## 7. Screen states (visual only; Kai owns timing and flow)
- **First load:** empty card slots (2 dealer, 2 player); shoe reads "Shuffling…"; dock shows chips disabled.
- **Betting:** empty slots; chips enabled (unaffordable ones disabled); Deal is disabled until bet > 0.
- **Dealing:** cards fill the slots; the dealer's second card is a card back; the dock shows action buttons, all disabled.
- **Player turn:** active hand styling; enabled actions only (Double/Split disabled when not allowed).
- **Split hands:** several hand containers; one active; others at 0.6.
- **Dealer turn:** all player hands at 0.6 with no glow; the dealer zone label gets the active-hand accent dot.
- **Outcomes:** each hand gets a result pill, and the banner shows win, blackjack, lose, bust, push or net.
- **Out of chips:** the dock shows the out-of-chips panel in place of the chips.
- **Offline:** warning toast plus the offline shoe pill.
- **Help open:** sheet plus backdrop. Blurred surfaces: table, dock, sheet = 3.
