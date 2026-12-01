# Blackjackism v1: success criteria

Owner: Sloane (product-strategist). Each check is pass/fail. v1 is done when all pass.
Story ids refer to `docs/product/user-stories.md`.

| # | Criterion | Pass when | Checked by |
|---|---|---|---|
| 1 | First-time player finishes a round unaided | A person new to the app goes from first load to a settled round in under 60 seconds with no instructions | Usability review (Kai) |
| 2 | Rules are correct | 100% of cases in Dex's rules test cases (`docs/rules-test-cases.md` or wherever Dex publishes them) pass as unit tests | Vitest (Quinn) |
| 3 | House rules match the decision | Tests confirm: 6-deck shoe, dealer stands on soft 17, blackjack pays 3:2, no insurance or surrender controls exist | Vitest + visual QA (Quinn) |
| 4 | Full rounds work on phone and desktop | Scripted rounds (win, lose, push, blackjack, bust, double, split) complete at 390x844 and 1440x900 with no layout overflow | Playwright (Quinn) |
| 5 | Works when the API is down | With all Deck of Cards API requests blocked, a full round still completes and PM-8 notice shows | Mocked outage test (Quinn) |
| 6 | Bankroll persists | After a settled round and a page reload, the balance is the same; reset returns it to $1,000 | Playwright (Quinn) |
| 7 | Never stuck | At $0 the out-of-chips prompt (PM-3, PM-4) appears and reset leads to a playable table | Playwright (Quinn) |
| 8 | Readable glass | All text on glass meets WCAG AA contrast (4.5:1 normal, 3:1 large) | Accessibility check (Quinn) |
| 9 | Keyboard playable | A full round, including bet, double and split, completes with keyboard only; focus is always visible | Manual + Playwright (Quinn) |
| 10 | Reduced motion respected | With OS reduced-motion on, no flips, slides or bounces play; state changes are still clear | Visual QA (Quinn) |
| 11 | Play money is obvious | PM-1 is visible without scrolling on first load at both test sizes; PM-2 is on every screen | Visual QA (Quinn) |
| 12 | No real-money paths | No payment, purchase, prize, cash-out, login or external checkout link exists anywhere in the app | Code + visual review (Quinn) |
| 13 | Free components only | Every React Bits / 21st.dev component used is a free one; each dependency was approved by Theo | Dependency review (Theo) |
| 14 | Live on Netlify | The user's manual deploy from `main` is reachable on a Netlify URL and Nova's smoke test passes | Smoke test (Nova) |
| 15 | No console errors | A full round on the live URL produces zero uncaught errors in the browser console | Smoke test (Nova/Quinn) |

## How we'll know the proof of concept worked
Criteria 1, 4, 5 and 14 together answer the goal: polished, playable, resilient, deployed.
If any of those four fails, v1 hasn't proved its point, whatever else passes.
