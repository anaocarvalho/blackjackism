---
name: unit-test-rules
description: How to turn the rules test cases into automated Vitest tests. Use when writing or running rules tests.
---

# Unit test the rules

- File: `tests/rules/rules.test.js`; run `npx vitest run tests/rules`.
- One test per row of `docs/rules-test-cases.md`, named with its id ("T07 bust loses").
- Build cards with a helper: `c('A','S')`, `c('10','H')`.
- Test scoring (totals, soft flag), dealer decisions, split/double eligibility, outcomes and payouts.
- Add cases for every bug found, named `BUG-<n>`.
- A failing case is reported to the orchestrator with the id, expected and actual; Dex confirms
  whether the code or the test case is wrong.
