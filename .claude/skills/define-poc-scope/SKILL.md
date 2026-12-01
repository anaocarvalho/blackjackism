---
name: define-poc-scope
description: Defines what the blackjack proof of concept includes, defers and excludes. Use when setting or changing scope, or when someone proposes a new feature.
---

# Define proof-of-concept scope

Write `docs/product/scope.md` with these sections:
1. **Goal:** one sentence. Default: "Prove that a polished, glassmorphic, play-money blackjack
   game using the Deck of Cards API can be built and deployed to Netlify."
2. **Audience:** casual players on phone and desktop, including people new to blackjack.
3. **Must-have (v1):** bet with chips, deal, hit, stand, double, split, dealer play, payouts,
   bankroll saved between visits, glass UI, core micro-interactions, offline fallback deck,
   play-money disclaimer, live on Netlify.
4. **Later:** insurance, surrender, basic-strategy hints, stats, sound, themes, leaderboard.
5. **Out of scope:** real money, accounts/login, multiplayer, payments.
6. **Assumptions and open questions.**

Testing a new feature request: does it help prove the goal? Is it needed for a first-time
player to complete a round? If not, it goes to **Later**. Scope additions need user approval.
