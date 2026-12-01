---
name: netlify-toml-config
description: How to write netlify.toml for the React + Vite blackjack app. Use when creating or changing Netlify build, redirect or header settings.
---

# netlify.toml config

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"

# Single-page app fallback (only needed if client-side routes are added)
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

- Headers go in this file too (see `security-headers`).
- Functions (only if the proxy is needed) live in `netlify/functions/`.
- Validate locally with `npx netlify-cli build` (or `netlify build`) before deploying.
- Never put tokens in this file.
Docs: https://docs.netlify.com/configure-builds/file-based-configuration/
