# 0001: React + Vite + Tailwind v4, JavaScript, Vitest + Playwright
**Date:** 2026-12-01  **Status:** accepted

**Context:** The UI is built from React Bits and 21st.dev components, which are React components, so we need React and a build step. The first draft must be quick to scaffold, small, and build on Netlify with `npm run build` -> `dist`.

**Decision:**
- React 19 + Vite 8 (`@vitejs/plugin-react`), **JavaScript (.js/.jsx), not TypeScript**.
- Tailwind CSS v4 through the `@tailwindcss/vite` plugin. No `tailwind.config.js` and no PostCSS config; design tokens live in CSS (`@theme` in `src/styles/tokens.css`).
- State: `useReducer` + one custom hook (`useGame`). No state library, no router (one screen).
- Animation: **CSS first** (keyframes, transitions, `prefers-reduced-motion`). No animation library in the first draft (see `dependencies.md`).
- React Bits / 21st.dev components are **recreated by hand** in `src/components/ui/`, because the build container cannot reach their sites or CLIs. Each file starts with a comment crediting the source.
- Tests: Vitest (Node environment) for rules, reducer and shoe; Playwright for the browser.
- Node 22 (LTS) locally and on Netlify; Vitest 5 needs Node >= 22.12.

**Alternatives:**
- Plain HTML/JS, no build: simplest, but cannot use the React component libraries.
- TypeScript: safer types, but slower to write and nobody asked for it.
- Tailwind v3 with PostCSS config: more files and config for no gain.
- Next.js: server features we don't need; heavier on Netlify.
- Redux/Zustand/XState: one screen and one reducer don't need them.

**Consequences:** Few files and one `vite.config.js`. Components ported from sites that use Motion/GSAP have to be rewritten with CSS animation, which is a little more work per component but keeps the bundle small. Switching to TypeScript later is possible file by file.
