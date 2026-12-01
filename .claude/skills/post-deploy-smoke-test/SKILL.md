---
name: post-deploy-smoke-test
description: Checks a deployed site actually works. Use after every Netlify deploy, preview or production.
---

# Post-deploy smoke test

Against the deploy URL (Playwright or manual):
1. Page returns 200 and renders the table; no console errors; no CSP violations.
2. Shoe indicator shows a deck was created (API or offline mode noted).
3. Place a $5 bet, deal: four cards appear with images.
4. Hit or stand completes a round and shows a result; bankroll updates.
5. Reload: bankroll persisted.
6. Phone viewport: no horizontal scroll; controls reachable.
7. Headers present (`curl -sI <url>`): CSP, nosniff, referrer-policy.

Report: URL, pass/fail per step, screenshot of the table. Any failure on production → tell the
orchestrator immediately with a rollback option (Netlify "Publish deploy" on the previous deploy).
