# 0004: Netlify static hosting
**Date:** 2026-12-01  **Status:** accepted

**Context:** Netlify is the only allowed host. The user will deploy manually from `main`. The app is a static single page with no server code.

**Decision:**
- `netlify.toml` at the repo root: build command `npm run build`, publish `dist`, `NODE_VERSION = "22"`.
- No redirects needed (one page, no client router). No Netlify Functions in the first draft.
- `package-lock.json` is committed so Netlify installs exact versions with `npm ci`.
- Netlify must not run tests or download Playwright browsers; `npm run build` is `vite build` only.
- No secrets and no environment variables are needed.
- Headers (CSP etc.) are Nova's call; they must allow `connect-src` and `img-src` for `https://deckofcardsapi.com`.

**Alternatives:**
- Netlify Functions proxy: only if CORS fails (see 0003).
- Other hosts: not allowed by project rules.

**Consequences:** Deploy is a plain static build. Adding a function later means creating `netlify/functions/` and setting `functions` in `netlify.toml`; nothing else moves.
