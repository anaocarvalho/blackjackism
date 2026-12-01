# Approved dependencies

Owner: Theo (solution architect). Anything not on this list needs Theo's approval
before it goes into `package.json`. Last reviewed 2026-12-01 (Agent Console added).

Verified: this exact set was installed from the npm registry in a scratch folder on
2026-12-01 (Node 22.23), `vite build` with React + Tailwind v4 succeeded
(about 68 kB gzipped JS for a hello-world) and a Vitest test ran.

## Approved

| Package | Range | Type | Licence | Why | Asked by |
|---|---|---|---|---|---|
| `react` | `^19.3.0` | dependency | MIT | UI framework (0001) | build plan |
| `react-dom` | `^19.3.0` | dependency | MIT | React DOM renderer | build plan |
| `vite` | `^8.4.0` | devDependency | MIT | Dev server and build (0001) | build plan |
| `@vitejs/plugin-react` | `^6.3.0` | devDependency | MIT | JSX + fast refresh for Vite 8 | Theo |
| `tailwindcss` | `^4.3.0` | devDependency | MIT | Styling (0001) | build plan |
| `@tailwindcss/vite` | `^4.3.0` | devDependency | MIT | Tailwind v4 Vite plugin; no PostCSS config needed | Theo |
| `vitest` | `^5.1.0` | devDependency | MIT | Unit tests (rules, reducer, shoe) in Node | build plan |
| `@playwright/test` | `^1.65.0` | devDependency | Apache-2.0 | Browser tests | build plan |

That is the whole list for the game: 2 runtime dependencies, 6 dev dependencies.

### Agent Console (server only, decision 0006)

| Package | Range | Type | Licence | Why | Asked by |
|---|---|---|---|---|---|
| `@anthropic-ai/sdk` | `^1.16.0` | dependency | Apache-2.0 | Managed Agents calls (`client.beta.agents/environments/sessions.*`) from Netlify Functions. Typed streaming, pagination and retries are a lot to hand-roll, and the docs say to use the SDK rather than raw HTTP for streams. Latest release 1.16.0 (2026-12-01); the Managed Agents file-scope features need >= 0.88. **Import only under `netlify/`**; `tests/agents-console/boundaries.test.js` fails if `src/` imports it. Not in the browser bundle, so bundle size doesn't apply. | Ace (Agent Console) |
| `@netlify/blobs` | `^11.1.12` | dependency | MIT | Stores agent/environment IDs, the session index and rate-limit counters without a database. Built into Netlify, with no account or keys to manage. Needs Node >= 22.12, which we already require. Import only under `netlify/`. | Ace (Agent Console) |

Conditions: both are server-only and appear in `dependencies` so Netlify's function bundler finds them. Any upgrade
past the major version needs Theo's review (both are fast-moving and pre-stable for Managed Agents).
Versions checked against the npm registry on 2026-12-01.

## Rejected (for the first draft)

| Package | Decision | Reason |
|---|---|---|
| `motion` (Framer Motion) | rejected for now | Deal, flip, chip and result effects can be done with CSS keyframes and transitions in well under 50 lines each; Motion adds ~30+ kB gzipped. Lumi/Kai may ask again with a specific effect CSS cannot do; if approved, it is the **only** animation library. |
| `gsap` | rejected | Same reason; and never alongside Motion. |
| `clsx`, `classnames` | rejected | Replaced by a 5-line `cn()` helper in `src/components/ui/cn.js`. |
| `tailwind-merge` | rejected | 21st.dev's `cn()` uses it to resolve class conflicts; we avoid conflicting classes instead. Not worth ~7 kB. |
| `@testing-library/react`, `jsdom`, `happy-dom` | rejected for now | Components are tested by Playwright; Vitest covers pure logic in Node. |
| `postcss`, `autoprefixer` | rejected | Not needed with `@tailwindcss/vite`. |
| `eslint` + plugins, `prettier` | deferred | Nice to have, not needed for a proof of concept. Riley may propose later. |
| `typescript`, `@types/*` | rejected | JavaScript project (0001). |
| State libraries (`redux`, `zustand`, `xstate`) | rejected | `useReducer` is enough (0002). |
| `react-router` | rejected | One screen. |
| `axios`, `ky`, `swr`, `@tanstack/react-query` | rejected | `fetch` + AbortController in ~40 lines. |
| `lucide-react`, icon packs | rejected for now | Inline SVG for the few icons needed. |
| Webfont packages | rejected | System font stack (`-apple-system, BlinkMacSystemFont, "SF Pro", system-ui, sans-serif`). |
| `@netlify/functions` | rejected | Only adds types/helpers. v2 functions are plain `export default async (req, context) => Response` in JavaScript. |
| `jsonwebtoken`, `cookie`, `bcrypt`, `iron-session` | rejected | Signed cookie and password check are ~40 lines with `node:crypto` (HMAC-SHA256, `timingSafeEqual`). |
| `gray-matter`, `js-yaml`, `yaml` | rejected | The agent-file frontmatter is simple (`name`, `description`, `tools`, `skills` list); a ~30-line parser with a test. |
| `react-markdown`, `marked`, `dompurify` | rejected for now | Agent replies render as plain text with code blocks. Rendering agent HTML is also an injection risk. |
| `eventsource`, `@microsoft/fetch-event-source` | rejected | The browser's built-in `EventSource` works (same-origin cookie, `Last-Event-ID` reconnect). |
| `ant` CLI / `claude-lock.json` | not used | Setup is a password-gated function instead (decision 0006). |
| `shadcn` CLI, `reactbits` CLI, 21st.dev CLI | not usable | The build container cannot reach their endpoints; components are recreated by hand (see below). |

## Conditions for React Bits and 21st.dev components

- Free components only; no Pro/paid ones.
- Recreate by hand in `src/components/ui/<Name>.jsx`, JavaScript variant, Tailwind classes, colours from tokens.
- First lines of each file credit the source:
  `// Recreated by hand from React Bits "<Name>" (https://reactbits.dev/...). Original licence: MIT + Commons Clause.`
  or `// Recreated by hand from 21st.dev "<Name>" by <author> (<url>). Original licence: <licence>.`
- Replace any `motion`/`gsap` usage with CSS animation; replace `cn` from `@/lib/utils` with our `cn.js`; drop TypeScript types.
- Every animation must have a `prefers-reduced-motion: reduce` path.
- If a component truly cannot work without a new package, stop and ask Theo (through Ace) before installing.

## Runtime requirements

- Node `>=22.12` (`"engines": { "node": ">=22.12" }`); Netlify `NODE_VERSION = "22"`.
- Playwright browsers are installed by developers/QA with `npx playwright install chromium`;
  never in Netlify's build.
