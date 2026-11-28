[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/n1uz1/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/n1uz1/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth & Ledger

A household budget for the Rivera family. Review monthly cash flow and category envelopes, find transactions, pay scheduled bills, and track savings goals. The sample budget opens in November 2026.

Open `app/index.html` in a browser, or run `node serve.ts` with Node.js 22.18 or later and visit [localhost:8080](http://localhost:8080). Changes are saved in your browser's local storage.

Recording a bill payment adds an expense dated on its due date. Undo removes that entry. Savings contributions update the goal tracker, and the savings rate on the overview reflects the share of income left after expenses.

From the repository root, run `node capture.mjs` in an environment that provides the configured Chromium and Playwright paths. The script tests the app and records the four JPEGs in `shots.json`. Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to package the app and screenshots for the bounty.

[Make the best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457)
