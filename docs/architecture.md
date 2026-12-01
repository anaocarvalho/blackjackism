# Blackjackism architecture (first draft)

Owner: Theo. Decisions: `docs/decisions/0001`–`0004`, packages: `docs/decisions/dependencies.md`.
Rules behaviour: Dex's spec (house rules: 6 decks, S17, blackjack 3:2, dealer peek, double on
any first two cards, double after split, split to 4 hands, split aces get one card each and no
re-split, no insurance/surrender). Bankroll $1,000; chips $5/$25/$100/$500.

## Folder layout and setup

```
package.json  "type":"module"; engines node >=22.12; scripts below
vite.config.js  plugins [react(), tailwindcss()]; test: { environment:'node', include:['tests/**/*.test.js'] }
playwright.config.js  testDir 'tests/e2e'; webServer 'npm run build && npm run preview' on :4173
netlify.toml  [build] command="npm run build" publish="dist"; [build.environment] NODE_VERSION="22"
index.html    <div id="root">, <script type="module" src="/src/main.jsx">; no CDN scripts
src/main.jsx  createRoot + <StrictMode><App/>; imports ./styles/index.css
src/App.jsx   const game = useGame(); renders <Table game={game}/> and <Toast/>; layout only
src/rules/    cards.js score.js dealer.js actions.js payout.js index.js   (pure, see 0002)
src/api/      deckClient.js localShoe.js shoe.js
src/game/     gameReducer.js useGame.js storage.js constants.js
src/components/      Table DealerArea PlayerHand Card ChipTray ActionBar ResultBanner Toast (.jsx)
src/components/ui/   hand-recreated React Bits / 21st.dev pieces + cn.js
src/styles/   index.css (@import "tailwindcss"; @import "./tokens.css"; keyframes) tokens.css (@theme, Lumi's values)
tests/rules/ tests/game/ tests/api/   *.test.js (Vitest, Node)
tests/e2e/                            *.spec.js (Playwright, uses ?shoe=local&stack=...)
```
Scripts: `dev`=`vite`, `build`=`vite build`, `preview`=`vite preview`, `test`=`vitest run`,
`test:e2e`=`playwright test`. Commit `package-lock.json`. Add `dist/`, `node_modules/`,
`test-results/`, `playwright-report/` to `.gitignore`.

## Card shape (everything after `src/api/` uses only this)

```js
{ code: 'KH', rank: 'K', suit: 'H', image: 'https://deckofcardsapi.com/static/img/KH.svg' }
// rank: 'A','2'..'10','J','Q','K'  (API value '10'/'JACK'... normalised; ten's code stays '0H')
// suit: 'S','H','D','C'.  image may be null -> <Card> draws a CSS face; also on <img onError>.
```

## src/api contracts

**deckClient.js** (only file that knows the API; `export const BASE_URL = 'https://deckofcardsapi.com/api/deck'`)
- `newShoe(deckCount = 6) -> Promise<{ deckId, remaining }>`  GET `/new/shuffle/?deck_count=6`
- `draw(deckId, count) -> Promise<{ cards: Card[], remaining }>`  GET `/{id}/draw/?count=n`
- `reshuffle(deckId) -> Promise<{ remaining }>`  GET `/{id}/shuffle/`
- `normaliseCard(apiCard) -> Card` (exported for tests)
- Every call: `fetch` with AbortController, `TIMEOUT_MS = 6000`. Rejects with
  `DeckError { kind: 'timeout'|'network'|'http'|'api'|'short' }` on timeout, network error,
  non-2xx, `success:false`, or fewer cards than asked. No retries here.

**localShoe.js** (no network; `rng` injectable for tests, default `Math.random`)
- `createLocalShoe({ deckCount = 6, rng, stack = [] }) -> { draw(n): Card[], reshuffle(), remaining() }`
- Fisher-Yates shuffle of 6x52 cards; image URLs use the same API static paths.
- `stack` = card codes (e.g. `['AS','KH']`) dealt first, in order, before the shuffled shoe.
- If it runs out mid-draw it reshuffles itself; it never throws.

**shoe.js** (the facade; the only api module `src/game/` imports)
- `createShoe({ forceLocal = false, stack = [], client = deckClient, rng }) -> shoe`
- `shoe.init() -> Promise<{ mode, remaining }>`: `newShoe(6)`; on failure switch to local.
- `shoe.draw(n) -> Promise<{ cards, mode, remaining, fellBack }>` **never rejects**.
  api mode: `client.draw`; on failure `newShoe` **once** then draw; on second failure switch
  to local for the session and draw there. `fellBack` is true only on the call that switched.
- `shoe.reshuffleIfLow(threshold = 78) -> Promise<{ mode, remaining }>`; same failure path.
- `shoe.mode()` -> `'api' | 'local'`. `forceLocal` or a non-empty `stack` starts in local mode.

Data flow for one draw:
```
component -> actions.hit() -> useGame: SET_BUSY true -> await shoe.draw(1)
   -> deckClient (6 s) --fail--> new shoe once --fail--> localShoe (session)
   <- { cards, mode, remaining, fellBack } -> dispatch HIT {card} (+ SHOE_UPDATED, notice)
```

## src/game: state shape (`gameReducer.js`, pure, money in dollars, halves allowed)

```js
{
  phase: 'loading'|'betting'|'dealing'|'playerTurn'|'dealerTurn'|'settled',
  bankroll: 1000,             // stake leaves the bankroll when placed (deal, double, split)
  bet: 0,                     // bet being built during 'betting'
  hands: [{ cards, bet, doubled, fromSplit, splitAces, done, result }],
  //   result: null | 'blackjack'|'win'|'push'|'lose'|'bust'
  activeHand: 0,
  dealer: { cards: [], holeHidden: true },
  shoe: { mode: 'api'|'local', remaining: 0 },
  message: null,              // toast text, e.g. offline notice
  busy: false,                // true while drawing or a key animation runs
  lastBet: 0,                 // for rebet on NEXT_ROUND
}
```

## Reducer actions (invalid action for the phase = return state unchanged)

| Action | Payload | Effect |
|---|---|---|
| `READY` | `{ bankroll, shoe }` | loading -> betting |
| `ADD_CHIP` | `{ amount }` | betting; only if `bet + amount <= bankroll` |
| `CLEAR_BET` | - | betting; bet = 0 |
| `DEAL_START` | - | betting, bet >= 5 -> dealing; bankroll -= bet; busy |
| `CARDS_DEALT` | `{ cards: [p1, d1, p2, d2] }` | one hand; dealer `[d1, d2]`. If player or dealer has blackjack (peek): reveal and settle at once -> settled. Else -> playerTurn. busy false |
| `HIT` | `{ card }` | add to active hand; bust or 21 -> done, advance |
| `STAND` | - | active hand done, advance |
| `DOUBLE` | `{ card }` | bankroll -= hand.bet; bet x2; doubled; add card; done; advance |
| `SPLIT` | `{ cards: [c1, c2] }` | split active hand into two (each + one new card, bankroll -= bet); split aces: both done |
| `DEALER_DRAW` | `{ card }` | add card to dealer |
| `SETTLE` | - | dealerTurn -> settled; results + payouts via `rules/payout`; bankroll += returns |
| `NEXT_ROUND` | - | settled -> betting; clear hands/dealer; `bet = lastBet` if affordable else 0 |
| `RESET_BANKROLL` | - | betting or settled; bankroll = 1000, bet = 0 |
| `SHOE_UPDATED` | `{ mode, remaining }` | update `shoe` |
| `SET_BUSY` | `{ busy }` | |
| `NOTICE` / `DISMISS_NOTICE` | `{ message }` / - | set / clear `message` |

"Advance": move `activeHand` to the next hand not done. If none: all hands bust -> reveal hole,
settle without dealer draws -> settled; otherwise -> dealerTurn with `holeHidden: false`.
Returns per hand (stake included): blackjack 2.5x bet, win 2x, push 1x, lose/bust 0.

## useGame hook API (`useGame.js`; the only thing components use)

```js
const {
  state,                        // reducer state above
  can: { addChip(amount), deal, hit, stand, double, split, nextRound, resetBankroll }, // booleans; addChip is fn
  totals: { hands: [{ total, soft, blackjack, bust }], dealer },  // dealer total ignores hidden hole
  actions: { addChip(amount), clearBet(), deal(), hit(), stand(), double(), split(),
             nextRound(), resetBankroll(), dismissNotice() },
} = useGame();
```
- `can.*` come from `src/rules/actions.js` + `phase` + `busy`; every action re-checks `can` and
  `busy` itself (a ref lock), so a double click never draws twice.
- On mount: read `?shoe=local` and `?stack=` from `location.search`, `createShoe(...)` in a
  `useRef`, `await shoe.init()`, load bankroll via `storage.js`, dispatch `READY`.
  Guard against StrictMode double-mount (create the shoe once; ignore stale async results).
- Deal: `DEAL_START` -> `reshuffleIfLow(78)` -> `draw(4)` -> `CARDS_DEALT`.
- Dealer turn: effect on `phase === 'dealerTurn'`: while `rules.dealerShouldHit(cards)` draw 1 ->
  wait `DEALER_STEP_MS` -> `DEALER_DRAW`; then `SETTLE`. One running loop only (ref guard).
- After every draw: `SHOE_UPDATED`; if `fellBack`, `NOTICE` "Cards are now dealt locally" once.
- Persist bankroll after `SETTLE` and `RESET_BANKROLL` only.

**storage.js:** `loadBankroll() -> number` (default 1000; bad data -> 1000),
`saveBankroll(n)`; key `blackjackism:v1` in `localStorage`, wrapped in try/catch.
**constants.js:** `STARTING_BANKROLL=1000`, `CHIPS=[5,25,100,500]`, `MIN_BET=5`, `DECK_COUNT=6`,
`RESHUFFLE_AT=78`, `DEALER_STEP_MS=500` (Kai may tune; 0 under reduced motion).

## src/rules (names Dex's spec and Riley implement; all pure)
`cardPoints(card)`, `handValue(cards) -> { total, soft }`, `isBlackjack(cards)`, `isBust(cards)`,
`dealerShouldHit(cards)` (S17), `canDouble(hand, bankroll)`, `canSplit(hand, handsCount, bankroll)`,
`settleHand(hand, dealerCards) -> { result, returned }`. A 21 on a split hand is not blackjack.

## Components
Props only from `useGame` (via `App`). No fetch, no `src/api/` imports. `Card` handles face-down,
image load failure (CSS face) and its own flip/deal CSS animation. `components/ui/` holds
presentational pieces with no game logic.
