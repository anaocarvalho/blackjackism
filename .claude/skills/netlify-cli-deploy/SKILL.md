---
name: netlify-cli-deploy
description: How to link and deploy the site with the Netlify CLI (drafts and production). Use when deploying; production only after QA sign-off and user approval.
---

# Netlify CLI deploy

Auth: `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` from the environment (never written to files).
If they're missing, stop and ask the orchestrator to get the user to provide them, or use
the Netlify GitHub integration (connect the repo in the Netlify UI) instead.

```bash
npx netlify-cli status
npx netlify-cli deploy --build                 # draft deploy → unique preview URL
npx netlify-cli deploy --build --prod          # production: ONLY with QA sign-off + user approval
```

Before production, confirm in your handoff: QA sign-off file exists and is current, the user's
approval was relayed by the orchestrator, the draft URL passed the smoke test.
After any deploy, run `post-deploy-smoke-test` and report the URL.
