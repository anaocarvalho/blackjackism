---
name: security-headers
description: Security headers and Content-Security-Policy for the site that still allow the Deck of Cards API and its images. Use when configuring or debugging headers.
---

# Security headers

```toml
[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://deckofcardsapi.com; connect-src 'self' https://deckofcardsapi.com; frame-ancestors 'none'; base-uri 'self'"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

- `'unsafe-inline'` in style-src is often needed by animation libraries setting inline styles; keep it only if required.
- If a chosen component loads anything external (fonts, shaders, images), add that host deliberately.
- After deploy, open the site and check the console for CSP violations.
