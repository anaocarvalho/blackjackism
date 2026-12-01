# Blackjackism v1: user stories

Owner: Sloane (product-strategist). Copy ids (PM-n) refer to `docs/product/scope.md`.
Rules details (split limits, double after split, peek) follow Dex's rules spec.

### US-1: First visit
As a new player, I want to see a ready table and know it's free so that I can start without worry.
**Acceptance checks**
- Given no saved data, when the app loads, then the bankroll shows $1,000 and chips are ready to tap.
- Given first load, then PM-1 is visible without scrolling on phone and desktop, and PM-2 is in the footer.
**Owner(s):** Riley, Kai, Lumi  **Priority:** must

### US-2: Place a bet
As a player, I want to tap chips to build a bet so that I choose how much to play.
**Acceptance checks**
- Given $1,000, when I tap $25 twice, then the bet shows $50 and the available balance shows $950.
- Given a bet, when I tap Clear, then the bet returns to the balance.
- Given a chip worth more than my balance, then that chip is disabled.
- Given no bet, then Deal is disabled.
**Owner(s):** Riley  **Priority:** must

### US-3: Deal
As a player, I want to deal the cards so that the round starts.
**Acceptance checks**
- Given a bet, when I press Deal, then I get two face-up cards and the dealer gets one face-up and one face-down card.
- Given an ace or 10-value dealer upcard, then the dealer peeks and a dealer blackjack ends the round right away.
- Given my first two cards are a blackjack and the dealer has none, then I'm paid 3:2 without taking actions.
**Owner(s):** Riley, Dex  **Priority:** must

### US-4: Hit and stand
As a player, I want to hit or stand so that I control my hand.
**Acceptance checks**
- Given my turn, when I hit, then one card is added and my total updates (soft totals shown correctly).
- Given my total goes over 21, then the hand busts and my turn ends.
- Given my turn, when I stand, then play moves to the next hand or the dealer.
**Owner(s):** Riley  **Priority:** must

### US-5: Double down
As a player, I want to double on a strong start so that I can win more.
**Acceptance checks**
- Given my first two cards and enough balance, when I double, then my bet doubles, I get exactly one card, and the hand stands.
- Given not enough balance or more than two cards, then Double is disabled.
**Owner(s):** Riley, Dex  **Priority:** must

### US-6: Split
As a player, I want to split a pair so that I play two hands.
**Acceptance checks**
- Given two equal-value cards and enough balance, when I split, then two hands appear, each with a bet equal to the original.
- Given split hands, then I play them one at a time and the active hand is clearly marked.
- Given split aces, then each gets one card and stands automatically.
- Given 21 on a split hand, then it pays 1:1, not 3:2.
**Owner(s):** Riley, Dex, Kai  **Priority:** must

### US-7: Dealer turn
As a player, I want to watch the dealer play so that I trust the result.
**Acceptance checks**
- Given I've finished, then the hole card is revealed and the dealer draws until 17 or more, standing on soft 17.
- Given all my hands busted, then the dealer reveals but doesn't draw.
**Owner(s):** Riley, Dex  **Priority:** must

### US-8: See the result
As a player, I want a clear result for each hand so that I know what happened.
**Acceptance checks**
- Given the round settles, then each hand shows Win, Lose, Push, Bust or Blackjack and the amount won or lost.
- Given a $10 bet, then blackjack returns $25, a win $20, a push $10, a loss $0.
- Given settlement, then the balance updates once, matching the payout.
**Owner(s):** Riley, Kai  **Priority:** must

### US-9: Rebet
As a player, I want to repeat my last bet in one tap so that play keeps flowing.
**Acceptance checks**
- Given a settled round and enough balance, when I press Rebet, then the same bet is placed and I can deal.
- Given not enough balance for the last bet, then Rebet is disabled and I can build a new bet.
**Owner(s):** Riley, Kai  **Priority:** must

### US-10: Out of chips
As a player who lost everything, I want an easy reset so that I'm never stuck.
**Acceptance checks**
- Given a balance below $5 after settlement, then PM-3 shows with a PM-4 button.
- When I press PM-4, then the balance is $1,000 and I can bet straight away.
- Given any time between rounds, then PM-5 resets after the PM-6 confirm. There's no limit or cost.
**Owner(s):** Riley, Kai  **Priority:** must

### US-11: Return later
As a returning player, I want my balance kept so that my session continues.
**Acceptance checks**
- Given a settled round, when I reload or come back later, then the balance is unchanged.
- Given I reload mid-round, then I can't recover or duplicate the bet in play.
**Owner(s):** Riley, Theo  **Priority:** must

### US-12: API offline
As a player on a bad connection, I want the game to keep working so that I'm not blocked.
**Acceptance checks**
- Given the Deck of Cards API fails or times out, then the game switches to a local shoe and PM-8 shows.
- Given the local shoe, then cards still display and a full round completes.
**Owner(s):** Riley, Theo  **Priority:** must

### US-13: Keyboard play
As a keyboard user, I want every control reachable so that I can play without a mouse.
**Acceptance checks**
- Given keyboard only, then I can place chips, deal, hit, stand, double, split, rebet and reset.
- Given focus moves, then the focused control is always visibly outlined.
- Given results change, then they're announced to screen readers.
**Owner(s):** Riley, Kai  **Priority:** must

### US-14: Reduced motion
As a player sensitive to motion, I want animations reduced so that play is comfortable.
**Acceptance checks**
- Given OS reduced-motion is on, then card flips, slides and celebration effects are replaced by instant or fade changes.
- Given reduced motion, then every result and state change is still clear.
**Owner(s):** Kai, Riley  **Priority:** must

### US-15: Phone and desktop
As a player on any device, I want the table to fit my screen so that I can play anywhere.
**Acceptance checks**
- Given a 390x844 phone or 1440x900 desktop, then the table, hands, chips and actions fit without horizontal scroll.
- Given touch, then every control is at least 44x44 px.
**Owner(s):** Lumi, Riley  **Priority:** must

### US-16: Hints, stats, insurance, surrender, sound
As a regular player, I want extras so that the game stays interesting.
**Acceptance checks**
- Given v1, then none of these appear. Each needs the user's approval before work starts.
**Owner(s):** Sloane  **Priority:** later
