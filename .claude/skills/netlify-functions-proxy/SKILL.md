---
name: netlify-functions-proxy
description: A Netlify Function that relays Deck of Cards API calls if browsers can't call the API directly (CORS). Use only if direct browser calls fail.
---

# Netlify Functions proxy (only if needed)

Use only if the browser test shows CORS errors calling deckofcardsapi.com directly.

`netlify/functions/deck.mjs`:
```js
export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/deck/, '');
  if (!/^[\w/]*$/.test(path)) return new Response('Bad path', { status: 400 });
  const upstream = `https://deckofcardsapi.com/api/deck${path}${url.search}`;
  const res = await fetch(upstream);
  return new Response(res.body, { status: res.status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
};
export const config = { path: '/api/deck/*' };
```
- Only forward to deckofcardsapi.com (no open proxy). Only GET.
- Then Riley changes the client base URL to `/api/deck`, and CSP `connect-src` can drop the external host.
- Record the decision with Theo (decision record).
