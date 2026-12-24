# Playwright demo suite for an ASP.NET Core application

[![Playwright tests](https://github.com/galansconsulting/playwright-dotnet-demo/actions/workflows/playwright.yml/badge.svg)](https://github.com/galansconsulting/playwright-dotnet-demo/actions/workflows/playwright.yml)

A small UI and API test suite written with Playwright and TypeScript, by [GALANS CONSULTING](https://www.galansconsulting.com).

> **This is a demo, not client work.** The application under test is [eShopOnWeb](https://github.com/NimblePros/eShopOnWeb), a public ASP.NET Core sample maintained by NimblePros under the MIT license. We did not build it and we are not affiliated with its authors. eShopOnWeb has its own .NET tests; this suite is separate and does not reuse them.

![Playwright report with 26 passing tests](docs/report.png)

## What it covers

26 tests: 12 in the browser and 14 against the API.

| Area | What is checked |
| --- | --- |
| Catalog | Paging without repeated products, combined filters, no results |
| Basket | Totals, repeated products, removal, and a quantity limit enforced by the server |
| Checkout | A guest fills the basket, signs in without losing it, pays, and finds the order in the history |
| Access | Unknown credentials, customers kept out of the admin area, one customer unable to open another's order |
| API | Tokens, roles (401 and 403), create/read/update/delete, duplicates, invalid data, paging limits |

## Does it catch real bugs?

Passing tests prove little on their own. We introduced eight faults into a copy of the application, one at a time, and ran the matching half of the suite (UI or API) against each. Every fault was caught, and only by tests related to it.

| Fault introduced | Tests that failed |
| --- | --- |
| Basket total ignores the quantity | Basket total; guest checkout |
| Order details skip the ownership check | A customer cannot open the order of another customer |
| Guest basket is lost at sign-in | Guest checkout |
| Web catalog ignores the type filter | Filters by brand and type (UI) |
| API catalog ignores the type filter | Filters by brand and type (API) |
| Any signed-in user can create products | Needs the product manager role |
| Duplicate product names are accepted | Rejects a duplicate name |
| A price of zero is accepted | Rejects a price of zero |

This was a one-off exercise on 24 December 2026. It is not part of the automated run.

## Run it

You need Node.js 22 or later, the .NET 11 SDK and Git. SQL Server is not needed: the application runs with an in-memory database.

```bash
npm ci
npx playwright install chromium
npm run app:setup   # downloads eShopOnWeb at a fixed commit and builds it
npm test            # starts the web site and the API, then runs all tests
npm run report      # opens the HTML report
```

`npm run test:ui` and `npm run test:api` run one half. Ports 5001 and 5099 must be free.

## How it is built

- **Independent tests.** Each test that needs a customer registers a new one, and API tests delete what they create, so tests run in parallel and in any order.
- **No retries and no fixed waits.** An unstable test shows up as a failure.
- **Evidence on failure.** Playwright keeps a trace and a screenshot of each failed test.
- **A fixed target.** The application is pinned to one commit, so a red run means that something here changed.
- **Page objects only for the UI.** API tests call the endpoints directly.

```
pages/     page objects
support/   configuration, fixtures and API helpers
tests/ui   browser tests
tests/api  API tests
scripts/   downloads and builds the application
```

## Limits

- Chromium only.
- With in-memory databases, the web site and the API do not share data. A product created through the API does not appear in the shop, so no test covers that path.
- It does not cover performance, accessibility or visual changes.
- The accounts and password in `support/env.ts` are public demo credentials from the eShopOnWeb source code, not secrets.

## Copyright

Copyright (c) 2026 GALANS CONSULTING. All rights reserved. You may read this code and run it to evaluate our work. Any other use needs our written permission: see [LICENSE](LICENSE).

eShopOnWeb is not part of this repository. It is downloaded separately and keeps its own MIT license.
