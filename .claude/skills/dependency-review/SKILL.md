---
name: dependency-review
description: Approves or rejects a new npm dependency for the project. Use whenever a component or feature would add a package.
---

# Dependency review

For each package, answer:
1. **Need:** can we do this in < 50 lines ourselves or with what's installed?
2. **Size:** gzipped size (bundlephobia.com); flag anything > 30 kB for a proof of concept.
3. **Licence:** MIT/Apache/BSD/ISC ok; anything else needs the user.
4. **Health:** maintained within the last year; reasonable downloads.
5. **Overlap:** don't allow two animation libraries (e.g. Motion and GSAP) unless unavoidable.

Decision: approve / approve with conditions / reject, with one-line reason.
Record approvals in `docs/decisions/dependencies.md` (package, version range, why, who asked).
Expected approvals: react, react-dom, vite, tailwindcss, vitest, @playwright/test, and one
animation library chosen to match the React Bits components Lumi and Kai pick.
