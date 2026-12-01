---
name: bug-reporting
description: How to write a clear, reproducible bug report and route it to the owner. Use whenever a test or check fails.
---

# Bug reporting

File: `docs/qa/bugs/BUG-<n>-short-title.md`

```
# BUG-<n>: <title>
**Severity:** blocker | major | minor   **Owner:** frontend-developer (or spec owner)
**Found in:** commit / preview URL
**Steps:** 1… 2… 3…
**Expected:** (cite spec: rules-spec, MI-<n>, style guide)
**Actual:**
**Evidence:** test name + output, screenshot path
**Test added:** BUG-<n> test name (so it can't come back)
```

Sign-off (`docs/qa/signoff.md`): date, commit, tests run and results, open bugs (none blocking), verdict.
