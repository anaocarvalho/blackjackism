# 10. Netlify deployment expert

**Purpose:** Gets the game live on **Netlify** (the only hosting platform), with
preview links for every change and a safe production release.

## Responsibilities
- Set up Netlify config for a React + Vite build.
- Link the GitHub repo and set up deploy previews.
- Add security headers that still allow the Deck of Cards API and its images.
- Deploy previews, then production after your approval.
- Check the live site actually works after each deploy.

## Skills
| Skill | What it does |
|---|---|
| `netlify-toml-config` | `netlify.toml` with build command `npm run build`, publish directory `dist`, Node version, single-page-app redirect if needed |
| `netlify-cli-deploy` | Netlify CLI: link site, draft deploys, production deploys |
| `deploy-previews` | Preview link for each branch/pull request so you can try changes before they go live |
| `security-headers` | Content-Security-Policy allowing `deckofcardsapi.com` for API calls and images, plus standard headers; verifies glass effects and fonts aren't blocked |
| `netlify-functions-proxy` *(only if needed)* | A small Netlify Function relaying API calls if browsers block direct calls (the unconfirmed CORS question from the research) |
| `post-deploy-smoke-test` | After deploy: site loads, a shoe is created, a hand can be dealt, no console errors |

## Inputs → Outputs
- **In:** architecture (build settings), QA sign-off, your approval for production.
- **Out:** `netlify.toml`, preview links, production URL, deploy notes.

## Boundaries
- Uses Netlify only; no other hosting.
- Never deploys to production without QA sign-off and your approval.
- Keeps any Netlify tokens out of the repository.

## Done when
- The production URL is live, the smoke test passes, and previews work for new changes.
