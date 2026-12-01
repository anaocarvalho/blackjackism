---
name: deploy-previews
description: How to set up and use Netlify deploy previews for branches and pull requests. Use when configuring previews or sharing a change for review.
---

# Deploy previews

- Preferred: connect the GitHub repo in Netlify (Site configuration → Build & deploy → Continuous deployment).
  Production branch: `main`. Enable **deploy previews** for pull requests and **branch deploys** for working branches.
- Each PR gets a URL like `deploy-preview-<n>--<site>.netlify.app`; branch deploys get `<branch>--<site>.netlify.app`.
- Without the integration: use `npx netlify-cli deploy --build` (draft) to get a preview URL.
- Share previews with Quinn (QA) and the user via the orchestrator; production comes only after approval.
- Optional context-specific settings in netlify.toml: `[context.deploy-preview]`, `[context.branch-deploy]`.
