# Deploying Blackjackism on Netlify

Netlify is the only host for this project. The settings live in `netlify.toml`
at the repo root (build `npm run build`, publish `dist`, Node 22, security
headers, caching). You don't need to type them into Netlify by hand.

You never need to put a password, token or key in the repo to deploy.

## Option A: connect the GitHub repo (recommended)

Every push to `main` redeploys the site automatically.

1. Sign in at https://app.netlify.com.
2. Click **Add new site** → **Import an existing project** → **GitHub**.
3. Authorise Netlify if asked, then pick the `blackjackism` repository.
4. Branch to deploy: `main`. Leave build command and publish directory as
   shown (Netlify reads them from `netlify.toml`: `npm run build` and `dist`).
5. Click **Deploy**. Wait for the deploy log to say **Published**.
6. Optional: under **Site configuration → Build & deploy → Continuous
   deployment**, turn on **Deploy previews** (for pull requests) and
   **Branch deploys** so you can try changes before they reach `main`.
7. Optional: **Site configuration → Change site name** to pick a nicer
   `<name>.netlify.app` address.

## Option B: drag and drop the `dist` folder

Good for a one-off deploy without connecting GitHub.

1. On your computer, in the project folder, run:
   ```bash
   npm install
   npm run build
   ```
   This creates a `dist` folder.
2. Go to https://app.netlify.com/drop.
3. Drag the **`dist` folder** (not the whole project) onto the page.
4. Netlify gives you a URL when it's done.

Note: drag-and-drop only uploads `dist`, so `netlify.toml` is not read and the
security headers are **not** applied. To keep the headers, copy the
`[[headers]]` rules into a `dist/_headers` file before dragging, or use
Option A. Netlify Functions (the proxy below) also don't work with
drag-and-drop.

## What to check after deploying

Open the site URL and the browser's developer tools (Console tab).

1. The page loads and shows the table. No red errors in the Console, and no
   messages mentioning "Content Security Policy".
2. The game creates a deck (the shoe shows cards remaining).
3. Place a $5 play-money bet and deal: four cards appear with their pictures.
4. Hit or stand: the round finishes and the bankroll changes.
5. Reload the page: the bankroll is still there.
6. On a phone (or the dev tools phone view): no sideways scrolling and all
   buttons are reachable.
7. Headers (Option A): run `curl -sI https://<your-site>.netlify.app` and
   check you see `content-security-policy`, `x-content-type-options: nosniff`
   and `referrer-policy`.

If something is wrong, in Netlify open **Deploys**, pick the last good deploy
and click **Publish deploy** to roll back instantly.

## If the cards don't load

Look at the Console message:

- **"blocked by CORS policy"**: the card API is refusing calls from the
  browser. Fix: add a small Netlify Function that relays the calls through
  your own site (`/api/deck/...`). The team has this ready (skill
  `netlify-functions-proxy`): ask Ace to have Theo approve it, Nova add
  `netlify/functions/deck.mjs`, and Riley point the app at `/api/deck`.
  Needs Option A (GitHub) deploys; drag-and-drop can't run functions.
- **"Refused to connect" / "Refused to load the image" ... Content Security
  Policy**: the app is calling a host not allowed in `netlify.toml`. Tell Ace
  which host is named; Nova will add it if it's expected.
- **Network error / timeout**: deckofcardsapi.com may be down. The app should
  fall back to an offline shuffled deck; try again later.
