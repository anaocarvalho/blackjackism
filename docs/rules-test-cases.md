# Blackjackism rules test cases

Owner: Dex (`blackjack-expert`). These cases follow [`rules-spec.md`](rules-spec.md), and
every expected value comes from that spec. Quinn turns them into Vitest tests. Riley's
`src/rules/` must pass all of them.

## How to read a case

- **Card notation:** rank followed by suit letter. `AS` = `{rank:'A', suit:'S'}`,
  `10H` = `{rank:'10', suit:'H'}`, `KD` = `{rank:'K', suit:'D'}`. Parse as: last character is
  the suit, everything before it is the rank. (This is **not** the API code; the API writes ten
  as `0H`.)
- **Shoe:** a stacked shoe dealt from the front, in exactly this order:
  1st player card, dealer upcard, 2nd player card, dealer hole card, then every later draw
  in order (splits, hits, doubles, dealer draws).
- **Sentinel:** the card after the last expected draw. It must still be in the shoe at the end
  of the round. If it was drawn, something drew when it shouldn't have.
- **Defaults** unless a case says otherwise: bankroll before the round $1,000, bet $10.
  **Bankroll after = bankroll before + net.**
- **Actions** are player inputs only. Automatic events (auto-stand at 21, split aces standing,
  a natural ending the round) are listed under "Auto".
- **Split mechanics** (spec §3.5): the hand keeps its first card. Its second card starts a new
  hand directly to its right. Then draw 2: the first to the left hand, the second to the right
  hand. Hands are listed left to right. "h1, h2…" are positions at the end of the round.
- Totals are written `17s` (soft) or `17h` (hard).
- Use `fromSplit: true` for every hand that came from a split when calling `outcome`.

## Summary

| id | What it proves | Net ($10 bet) |
|---|---|---|
| T01 | Player blackjack, upcard 9 (no peek) pays 3:2, dealer doesn't draw | +$15 |
| T02 | Both blackjack → push | $0 |
| T03 | Dealer blackjack (A up) beats 19, no actions offered | −$10 |
| T04 | Soft 17 vs hard 17 pushes | $0 |
| T05 | A,6 + 10 becomes hard 17 | $0 |
| T06 | A,A,9 = soft 21 on 3 cards, not blackjack, pays 1:1 | +$10 |
| T07 | Player bust, dealer doesn't draw | −$10 |
| T08 | Dealer busts | +$10 |
| T09 | Double 11, draw 10 → 21 wins double | +$20 |
| T10 | Double 11, draw 3 → 14 loses double | −$20 |
| T11 | Split 8s, both 18 vs 17 | +$20 |
| T12 | Split aces: A,K = 21 not blackjack (1:1) | +$20 |
| T13 | K,10 is a splittable pair | $0 |
| T14 | Dealer stands on soft 17 (A,6) | +$10 |
| T15 | Dealer hits hard 16 | −$10 |
| T16 | Dealer A,5 + 10 = hard 16, hits again | +$10 |
| T17 | Re-split to 4 hands; 4th split refused | +$40 |
| T18 | All split hands bust → dealer reveals, doesn't draw | −$20 |
| T19 | Dealer blackjack via 10-value upcard (K up, A hole); no split offered | −$10 |
| T20 | Player blackjack vs ace upcard, dealer no blackjack: peek, then 3:2 | +$15 |
| T21 | $5 blackjack pays $7.50 (cents kept) | +$7.50 on $5 |
| T22 | Split 8s, double after split, dealer busts (skill's worked example) | +$30 |
| T23 | Double on 12 busts, dealer doesn't draw | −$20 |
| T24 | Split aces, one gets an ace: no re-split, stands on soft 12 | $0 |
| T25 | Split 10s, K,A = 21 pushes a dealer 3-card 21 | −$10 |
| T26 | Five-card 21 is not blackjack | +$10 |
| T27 | 10,6,A,A,A = hard 19 | +$10 |
| T28 | Dealer 2,4,A = soft 17 stands | +$10 |
| T29 | Dealer A,A is not blackjack; A,A,5 = soft 17 stands | +$10 |
| T30 | Busted split hand loses even though the dealer busts | $0 |
| T31 | Player blackjack vs 10 upcard, dealer no blackjack | +$15 |
| T32 | Can't double without the funds (bankroll $15) | +$10 |
| T33 | Can't split without the funds (bankroll $15) | −$10 |

---

## Round cases

### T01: Player blackjack, no peek
- Shoe: `AS 9H KD 7C` · sentinel `5S`
- Peek: no (upcard 9) · Actions: none · Auto: player natural ends the round
- Player: `AS KD` = 21s, `isBlackjack` true
- Dealer: `9H 7C` = 16h, draws 0 (round over, even though 16 would normally hit)
- Outcome: `blackjack` · returned $25 · **net +$15**

### T02: Both blackjack
- Shoe: `AS AH KD QC` · sentinel `5S`
- Peek: yes (A up) → dealer blackjack · Actions: none offered
- Player: `AS KD` = 21s, blackjack · Dealer: `AH QC` = 21s, blackjack, draws 0
- Outcome: `push` · returned $10 · **net $0**

### T03: Dealer blackjack beats 19
- Shoe: `10S AH 9D KC` · sentinel `5S`
- Peek: yes (A up) → dealer blackjack · Actions: **none offered** (no hit/stand/double)
- Player: `10S 9D` = 19h · Dealer: `AH KC` = 21s, blackjack, draws 0
- Outcome: `lose` · returned $0 · **net −$10**

### T04: Soft 17 vs hard 17
- Shoe: `AS 10H 6D 7C` · sentinel `5S`
- Peek: yes (10 up), no blackjack · Actions: stand
- Player: `AS 6D` = 17s · Dealer: `10H 7C` = 17h, draws 0
- Outcome: `push` · **net $0**

### T05: Soft hand turns hard
- Shoe: `AS 10H 6D 7C 10S` · sentinel `5S`
- Peek: yes, no blackjack · Actions: hit, stand
- Player: `AS 6D` = 17s → `AS 6D 10S` = 17h · Dealer: `10H 7C` = 17h, draws 0
- Outcome: `push` · **net $0**

### T06: Three-card soft 21 isn't blackjack
- Shoe: `AS 10H AD 8C 9S` · sentinel `5S`
- Peek: yes, no blackjack · Actions: hit · Auto: stands at 21
- Player: `AS AD` = 12s → `AS AD 9S` = 21s, `isBlackjack` false
- Dealer: `10H 8C` = 18h, draws 0
- Outcome: `win` (not `blackjack`) · returned $20 · **net +$10**

### T07: Player bust; dealer doesn't draw
- Shoe: `10S 10H 6D 7C 8S` · sentinel `5S`
- Peek: yes, no blackjack · Actions: hit · Auto: bust ends the hand
- Player: `10S 6D 8S` = 24h, bust, `soft` false
- Dealer: `10H 7C` = 17h, reveals, draws 0
- Outcome: `bust` · **net −$10**

### T08: Dealer busts
- Shoe: `10S 6H 2D 10C KS` · sentinel `5S`
- Peek: no (upcard 6) · Actions: stand
- Player: `10S 2D` = 12h · Dealer: `6H 10C` = 16h → `6H 10C KS` = 26h, bust, draws 1
- Outcome: `win` · **net +$10**

### T09: Double 11, draw 10
- Shoe: `5S 10H 6D 8C 10S` · sentinel `5H`
- Peek: yes, no blackjack · Actions: double (bankroll $990 ≥ bet $10) · Auto: stands after one card
- Player: `5S 6D 10S` = 21h, hand bet $20 · Dealer: `10H 8C` = 18h, draws 0
- Outcome: `win` · returned $40 · **net +$20**

### T10: Double 11, draw 3
- Shoe: `5S 10H 6D 8C 3S` · sentinel `5H`
- Peek: yes, no blackjack · Actions: double · Auto: stands on 14 (no more hits allowed)
- Player: `5S 6D 3S` = 14h, hand bet $20, `canHit(..., {doubled:true})` false
- Dealer: `10H 8C` = 18h, draws 0
- Outcome: `lose` · **net −$20**

### T11: Split 8s, both win
- Shoe: `8S 10H 8D 7C 3S KH 7D` · sentinel `5S`
- Peek: yes, no blackjack · Actions: split, hit (h1), stand (h1), stand (h2)
- Split draws: `3S` → h1, `KH` → h2
- h1: `8S 3S` = 11h → `8S 3S 7D` = 18h · h2: `8D KH` = 18h
- Dealer: `10H 7C` = 17h, draws 0
- Outcomes: h1 `win` +$10, h2 `win` +$10 · staked $20, returned $40 · **net +$20**

### T12: Split aces, A,K is not blackjack
- Shoe: `AS 10H AD 7C KS 9H` · sentinel `5S`
- Peek: yes, no blackjack · Actions: split · Auto: both split-ace hands stand
- Split draws: `KS` → h1, `9H` → h2
- h1: `AS KS` = 21s, `isBlackjack(…, {fromSplit:true})` false · h2: `AD 9H` = 20s
- Dealer: `10H 7C` = 17h, draws 0
- Outcomes: h1 `win` (returned $20, not $25), h2 `win` · **net +$20**

### T13: K,10 can split (equal value)
- Shoe: `KS 6H 10D 5C 9S` · sentinel `5H`
- Peek: no (upcard 6) · Check: `canSplit([KS,10D], 1)` → **true** · Actions: stand
- Player: `KS 10D` = 20h · Dealer: `6H 5C` = 11h → `6H 5C 9S` = 20h, draws 1
- Outcome: `push` · **net $0**

### T14: Dealer stands on soft 17
- Shoe: `10S AH 9D 6C` · sentinel `5S`
- Peek: yes (A up), hole 6, no blackjack · Actions: stand
- Player: `10S 9D` = 19h · Dealer: `AH 6C` = 17s, `dealerShouldHit` false, draws 0
- Outcome: `win` · **net +$10**

### T15: Dealer hits hard 16
- Shoe: `10S 10H 8D 6C 5S` · sentinel `5H`
- Peek: yes, no blackjack · Actions: stand
- Player: `10S 8D` = 18h · Dealer: `10H 6C` = 16h → `10H 6C 5S` = 21h, draws 1
- Outcome: `lose` · **net −$10**

### T16: Soft 16 becomes hard 16, hits again
- Shoe: `10S AH 9D 5C 10H 2S` · sentinel `5H`
- Peek: yes (A up), hole 5, no blackjack · Actions: stand
- Player: `10S 9D` = 19h
- Dealer: `AH 5C` = 16s → `+10H` = 16h → `+2S` = 18h, draws 2
- Outcome: `win` · **net +$10**

### T17: Re-split cap at 4 hands
- Shoe: `8S 10H 8D 6C 8H 2S 8C 3D 8S 4H 7C` · sentinel `5S`
- Peek: yes, no blackjack
- Actions, in order:
  1. split (1 → 2 hands): draws `8H` → hand 1 (`8S 8H`), `2S` → hand 2 (`8D 2S`)
  2. split hand 1 (2 → 3 hands): it keeps `8S`, `8H` moves right. Draws `8C` → `8S 8C`, `3D` → `8H 3D`
  3. split hand 1 (3 → 4 hands): it keeps `8S`, `8C` moves right. Draws `8S` → `8S 8S`, `4H` → `8C 4H`
  4. hand 1 `8S 8S`: `canSplit(hand, 4)` → **false**. Stand.
  5. stand (h2), stand (h3), stand (h4)
- Final hands: h1 `8S 8S` = 16h · h2 `8C 4H` = 12h · h3 `8H 3D` = 11h · h4 `8D 2S` = 10h
- Bankroll during play: $1,000 − $40 = $960
- Dealer: `10H 6C` = 16h → `+7C` = 23h, bust, draws 1
- Outcomes: all four `win` · staked $40, returned $80 · **net +$40**

### T18: Every split hand busts; dealer doesn't draw
- Shoe: `8S 10H 8D 6C 5S 4H KD QC` · sentinel `5H`
- Peek: yes, no blackjack · Actions: split, hit (h1), hit (h2)
- Split draws: `5S` → h1, `4H` → h2
- h1: `8S 5S` = 13h → `+KD` = 23h bust · h2: `8D 4H` = 12h → `+QC` = 22h bust
- Dealer: `10H 6C` = 16h, reveals, **draws 0** (`5H` would have made 21)
- Outcomes: both `bust` · **net −$20**

### T19: Dealer blackjack via 10-value upcard
- Shoe: `9S KH 9D AC` · sentinel `5S`
- Peek: yes (K up), hole A → dealer blackjack · Actions: **none offered**, including split
- Player: `9S 9D` = 18h · Dealer: `KH AC` = 21s, blackjack, draws 0
- Outcome: `lose` · **net −$10**

### T20: Player blackjack vs ace upcard, no dealer blackjack
- Shoe: `AS AH QD 5C` · sentinel `5S`
- Peek: yes (A up), hole 5, no blackjack · Actions: none · Auto: player natural ends the round
- Player: `AS QD` = 21s, blackjack · Dealer: `AH 5C` = 16s, reveals, draws 0
- Outcome: `blackjack` · **net +$15**

### T21: $5 blackjack pays $7.50
- Bet **$5** · Shoe: `AS 9H KD 7C` · sentinel `5S` (same cards as T01)
- Player: `AS KD` blackjack · Dealer: `9H 7C` = 16h, draws 0
- Outcome: `blackjack` · returned **$12.50** · **net +$7.50** · bankroll after $1,007.50
- (On a $10 bet the same cards give +$15.)

### T22: Split, double after split, dealer busts
- Shoe: `8S 6H 8D 10C 9S 3H 9D KS` · sentinel `5S`
- Peek: no (upcard 6) · Actions: split, stand (h1), double (h2)
- Split draws: `9S` → h1, `3H` → h2
- h1: `8S 9S` = 17h, bet $10 · h2: `8D 3H` = 11h → double → `+9D` = 20h, bet $20
- `canDouble([8D,3H], 980, 10)` → true (double after split allowed). Bankroll during play $970
- Dealer: `6H 10C` = 16h → `+KS` = 26h, bust, draws 1
- Outcomes: h1 `win` ($20 back), h2 `win` ($40 back) · staked $30, returned $60 · **net +$30**

### T23: Double on 12 and bust
- Shoe: `7S 9H 5D 8C KS` · sentinel `5S`
- Peek: no (upcard 9) · Actions: double (legal on any two cards)
- Player: `7S 5D KS` = 22h, bust, bet $20 · Dealer: `9H 8C` = 17h, reveals, draws 0
- Outcome: `bust` · **net −$20**

### T24: Split aces, ace arrives, no re-split
- Shoe: `AS 7H AD 10C AH 8S` · sentinel `5S`
- Peek: no (upcard 7) · Actions: split · Auto: both hands stand
- Split draws: `AH` → h1, `8S` → h2
- h1: `AS AH` = 12s. `canSplit(h1, 2, {fromSplitAces:true})` → false;
  `canHit(h1, {fromSplitAces:true})` → false; `canDouble(h1, 980, 10, {fromSplitAces:true})` → false
- h2: `AD 8S` = 19s
- Dealer: `7H 10C` = 17h, draws 0
- Outcomes: h1 `lose` −$10, h2 `win` +$10 · **net $0**

### T25: Split 10s, 21 is not blackjack and pushes a dealer 21
- Shoe: `KS 9H QD 7C AS 10H 5D` · sentinel `5S`
- Peek: no (upcard 9) · Actions: split, stand (h2) · Auto: h1 stands at 21
- Split draws: `AS` → h1, `10H` → h2
- h1: `KS AS` = 21s, not blackjack · h2: `QD 10H` = 20h (still splittable; player stands)
- Dealer: `9H 7C` = 16h → `+5D` = 21h, draws 1
- Outcomes: h1 `push` $0 (would be +$15 if wrongly scored as blackjack), h2 `lose` −$10 · **net −$10**

### T26: Five-card 21
- Shoe: `2S 10H 3D QC 4S 5H 7D` · sentinel `5S`
- Peek: yes, no blackjack · Actions: hit, hit, hit · Auto: stands at 21
- Player: `2S 3D` 5h → 9h → 14h → `2S 3D 4S 5H 7D` = 21h, not blackjack
- Dealer: `10H QC` = 20h, draws 0
- Outcome: `win` · **net +$10**

### T27: Three aces on a hard hand
- Shoe: `10S 9H 6D 8C AS AH AD` · sentinel `5S`
- Peek: no (upcard 9) · Actions: hit, hit, hit, stand
- Player: `10S 6D` 16h → `+AS` 17h → `+AH` 18h → `+AD` = 19h (hard)
- Dealer: `9H 8C` = 17h, draws 0
- Outcome: `win` · **net +$10**

### T28: Dealer multi-card soft 17 stands
- Shoe: `10S 2H 8D 4C AS` · sentinel `4H`
- Peek: no (upcard 2) · Actions: stand
- Player: `10S 8D` = 18h · Dealer: `2H 4C` = 6h → `+AS` = 17s, stands, draws 1
- Outcome: `win` · **net +$10**

### T29: Dealer A,A is not blackjack; A,A,5 stands
- Shoe: `10S AH 9D AC 5S` · sentinel `4H`
- Peek: yes (A up), hole A → **no** blackjack (soft 12) · Actions: stand
- Player: `10S 9D` = 19h · Dealer: `AH AC` = 12s → `+5S` = 17s, stands, draws 1
- Outcome: `win` · **net +$10**

### T30: Busted split hand loses although the dealer busts
- Shoe: `8S 6H 8D 10C 6S 9H 10D 8C` · sentinel `5S`
- Peek: no (upcard 6) · Actions: split, hit (h1), stand (h2)
- Split draws: `6S` → h1, `9H` → h2
- h1: `8S 6S` 14h → `+10D` = 24h bust · h2: `8D 9H` = 17h
- Dealer draws (h2 is still live): `6H 10C` 16h → `+8C` = 24h bust, draws 1
- Outcomes: h1 `bust` −$10, h2 `win` +$10 · **net $0**

### T31: Player blackjack vs 10 upcard, dealer no blackjack
- Shoe: `AS 10H KD 9C` · sentinel `5S`
- Peek: yes (10 up), hole 9, no blackjack · Actions: none · Auto: player natural ends the round
- Player: `AS KD` blackjack · Dealer: `10H 9C` = 19h, draws 0
- Outcome: `blackjack` · **net +$15**

### T32: Can't double without the funds
- Bankroll before **$15**, bet $10 (bankroll during play $5)
- Shoe: `5S 10H 6D 8C 10S` · sentinel `5H`
- Peek: yes, no blackjack · Check: `canDouble([5S,6D], 5, 10)` → **false** · Actions: hit · Auto: stands at 21
- Player: `5S 6D 10S` = 21h, bet stays $10 · Dealer: `10H 8C` = 18h, draws 0
- Outcome: `win` · **net +$10** · bankroll after $25

### T33: Can't split without the funds
- Bankroll before **$15**, bet $10 (bankroll during play $5)
- Shoe: `8S 10H 8D 7C` · sentinel `5S`
- Peek: yes, no blackjack · Check: `canSplit([8S,8D], 1, {bankroll:5, bet:10})` → **false** · Actions: stand
- Player: `8S 8D` = 16h · Dealer: `10H 7C` = 17h, draws 0
- Outcome: `lose` · **net −$10** · bankroll after $5

---

## Function unit cases

### U1: `handTotal`

| Cards | total | soft |
|---|---|---|
| (empty) | 0 | false |
| `AS` | 11 | true |
| `AS 6H` | 17 | true |
| `AS 6H 10D` | 17 | false |
| `AS AH` | 12 | true |
| `AS AH 9D` | 21 | true |
| `AS AH KD` | 12 | false |
| `AS KD` | 21 | true |
| `KS QH AD` | 21 | false |
| `AS 9H AD` | 21 | true |
| `AS 5H 9D` | 15 | false |
| `AS AH AD AC` | 14 | true |
| `10S 6H AD AC AH` | 19 | false |
| `5S 6H` | 11 | false |
| `JS QH` | 20 | false |
| `KS QH 2D` | 22 | false |
| 11 aces | 21 | true |
| 12 aces | 12 | false |
| `{rank:'1', suit:'S'}` | throws `TypeError` | |
| `{rank:'T', suit:'S'}` | throws `TypeError` | |

### U2: `isBlackjack` / `isBust`

| Call | Expected |
|---|---|
| `isBlackjack([AS, KD])` | true |
| `isBlackjack([KD, AS])` | true (order doesn't matter) |
| `isBlackjack([10H, AS])` | true |
| `isBlackjack([AS, KD], {fromSplit:true})` | false |
| `isBlackjack([AS, AH, 9D])` | false |
| `isBlackjack([AS, 5H, 5D])` | false |
| `isBlackjack([QS, KD])` | false |
| `isBlackjack([AS, AH])` | false |
| `isBust([KS, QH, 2D])` | true |
| `isBust([KS, QH, AD])` | false |
| `isBust([AS, AH, KD])` | false |

### U3: `dealerShouldHit` (S17)

| Dealer cards | Total | Expected |
|---|---|---|
| `10S 6H` | 16h | true |
| `9S 7H` | 16h | true |
| `AS 5H` | 16s | true |
| `AS 5H 10D` | 16h | true |
| `AS AH` | 12s | true |
| `AS 6H` | 17s | **false** |
| `10S 7H` | 17h | false |
| `2S 4H AD` | 17s | false |
| `AS AH 5D` | 17s | false |
| `5S AH AD` | 17s | false |
| `10S 6H AD` | 17h | false |
| `6S 5H 6D` | 17h | false |
| 6 aces | 16s | true |
| 7 aces | 17s | false |

### U4: `dealerPeeks`

| Upcard | Expected |
|---|---|
| `AS`, `10H`, `JD`, `QC`, `KS` | true |
| `9S`, `2H`, `7D` | false |

### U5: `canHit`

| Call | Expected |
|---|---|
| `canHit([10S, 6H])` | true |
| `canHit([AS, AH, 9D])` (21) | false |
| `canHit([10S, 6H, 8D])` (bust) | false |
| `canHit([5S, 6H, 3D], {doubled:true})` | false |
| `canHit([AS, 5H], {fromSplitAces:true})` | false |

### U6: `canSplit`

| Call | Expected |
|---|---|
| `canSplit([8S, 8D], 1)` | true |
| `canSplit([KS, 10D], 1)` | true |
| `canSplit([JS, QH], 3)` | true |
| `canSplit([AS, AH], 1)` | true |
| `canSplit([8S, 8D], 4)` | false (cap) |
| `canSplit([AS, AH], 2, {fromSplitAces:true})` | false (no re-split aces) |
| `canSplit([8S, 9D], 1)` | false |
| `canSplit([AS, KD], 1)` | false |
| `canSplit([8S, 8D, 8H], 1)` | false (not 2 cards) |
| `canSplit([8S, 8D], 1, {bankroll:5, bet:10})` | false |
| `canSplit([8S, 8D], 1, {bankroll:10, bet:10})` | true (exactly enough) |

### U7: `canDouble`

| Call | Expected |
|---|---|
| `canDouble([5S, 6H], 990, 10)` | true |
| `canDouble([7S, 5H], 990, 10)` | true (any two cards) |
| `canDouble([AS, 7H], 990, 10)` | true (soft hands too) |
| `canDouble([8D, 3H], 980, 10)` | true (after split; caller passes no flag) |
| `canDouble([5S, 6H], 10, 10)` | true (exactly enough) |
| `canDouble([5S, 6H], 5, 10)` | false (funds) |
| `canDouble([5S, 3H, 3D], 990, 10)` | false (3 cards) |
| `canDouble([AS, 9H], 980, 10, {fromSplitAces:true})` | false |
| `canDouble([KS, AS], 980, 10)` | false (21: auto-stand) |

### U8: `outcome`

| Player | Dealer | Options | Expected |
|---|---|---|---|
| `AS KD` | `10S 7H` | | `blackjack` |
| `AS KD` | `AH QC` | | `push` |
| `AS KD` | `7S 7H 7D` | | `blackjack` (natural beats 3-card 21) |
| `AS KD` | `10S 7H` | `{fromSplit:true}` | `win` |
| `AS KD` | `AH QC` | `{fromSplit:true}` | `lose` (split 21 vs natural) |
| `7S 7H 7D` | `AH QC` | | `lose` |
| `7S 7H 7D` | `10S 5H 6D` | | `push` (21 vs 21) |
| `10S 6H 8D` | `10H 6C 9S` | | `bust` (both bust: player loses) |
| `10S 2D` | `6H 10C KS` | | `win` |
| `10S 7D` | `10H 7C` | | `push` |
| `AS 6D` | `10H 7C` | | `push` (soft 17 = hard 17) |
| `10S 7D` | `10H 8C` | | `lose` |
| `10S 9D` | `10H 8C` | | `win` |

### U9: `payout` (amount returned)

| Call | Expected |
|---|---|
| `payout('blackjack', 10)` | 25 |
| `payout('win', 10)` | 20 |
| `payout('push', 10)` | 10 |
| `payout('lose', 10)` | 0 |
| `payout('bust', 10)` | 0 |
| `payout('blackjack', 5)` | 12.5 |
| `payout('blackjack', 15)` | 37.5 |
| `payout('win', 20)` (doubled hand) | 40 |
| `payout('surrender', 10)` | throws `Error` |

### U10: `isValidBet`

| Call | Expected |
|---|---|
| `isValidBet(5, 1000)` | true |
| `isValidBet(1000, 1000)` | true |
| `isValidBet(5, 5)` | true |
| `isValidBet(4, 1000)` | false |
| `isValidBet(0, 1000)` | false |
| `isValidBet(1005, 1000)` | false |
| `isValidBet(7.5, 1000)` | false (whole dollars) |
| `isValidBet(5, 4.5)` | false |

### U11: `needsReshuffle` and shoe rules

| Case | Expected |
|---|---|
| `needsReshuffle(312)` | false |
| `needsReshuffle(79)` | false |
| `needsReshuffle(78)` | true |
| `needsReshuffle(0)` | true |
| R1: round starts with 80 left and uses 5 cards (75 left) | No reshuffle during the round. Reshuffle after settlement, before the next deal |
| R2: round ends with 79 left | No reshuffle. Next round deals from the same shoe |
| R3: after a reshuffle | Shoe has 312 cards (API `remaining` = 312) |

### U12: `RULES` constant

`RULES` deep-equals
`{ decks: 6, shoeSize: 312, minBet: 5, startingBankroll: 1000, maxHands: 4, reshuffleAt: 78, blackjackPayout: 1.5, dealerHitsSoft17: false }`.
