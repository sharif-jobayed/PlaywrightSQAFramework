# PlaywrightSQAFramework

[![Tests](https://github.com/sharif-jobayed/PlaywrightSQAFramework/actions/workflows/ci.yml/badge.svg?branch=sj-main)](https://github.com/sharif-jobayed/PlaywrightSQAFramework/actions/workflows/ci.yml)

End-to-end UI and REST API test automation in TypeScript for [saucedemo.com](https://www.saucedemo.com).
The suite was rebuilt from a manual test plan: browser exploration with Playwright MCP, the Playwright
planner workflow, an Excel artifact set, then generator/healer-driven automation aligned case by case.

## What this repo proves

- **Manual QA foundations**: written test plan, five suites, 29 traceable cases, E2E charters.
- **Automation design**: strict Page Object Model. Specs contain no locators, `page` calls or
  assertions; page objects expose behaviour methods only.
- **Playwright preferred locators**: `getByRole`, `getByText`, `getByLabel`; a class selector only to
  scope a product card that has no ARIA role.
- **Playwright-first features**: one-time `storageState` auth via a setup project, `test.step` (boxed)
  for readable reports, a custom `toBeSorted()` matcher via `expect.extend`, and `testInfo.attach()`
  for API request/response payloads.
- **TypeScript discipline**: strict mode, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  ES2023, `tsc --noEmit` clean.
- **API testing**: schema checks, status codes, negative cases, auth token validation, payload echo.
- **Cross-browser**: same UI specs run in Chromium and Firefox.
- **CI/CD**: GitHub Actions matrix runs UI + API suites on every push and PR.
- **Reporting**: Playwright HTML, JUnit XML, Allure results.
- **Healer discipline**: failures diagnosed and fixed at source; no retry loops, no `test.fixme()`.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Runner | Playwright Test 1.66.1 | One runner for UI and API, built-in parallel execution |
| Language | TypeScript (strict, ES2023) | Type safety in page objects and fixtures |
| UI under test | saucedemo.com | Public demo with stable DOM and published credentials |
| API under test | JSONPlaceholder, DummyJSON | Public REST APIs, no setup cost |
| Manual artifacts | `artifacts/manual-testing/*.xlsx` | Editable plan, suites, cases, traceability, defect log |
| CI | GitHub Actions | Free for public repos, no local runner needed |
| Reports | HTML, JUnit, Allure | Human readable + machine consumable |

No Docker required. No paid services. Runs on Debian 13 with Node 24.

## Structure

```text
PlaywrightSQAFramework/
├── .github/workflows/ci.yml       # CI matrix: chromium, firefox, api
├── artifacts/manual-testing/
│   └── SauceDemo-Manual-Test-Artifacts.xlsx
├── specs/
│   ├── coverage.plan.md           # planner output: scenarios, steps, expectations
│   └── healer-log.md              # failures, root causes, fixes
├── scripts/generate-manual-artifacts.py  # rebuilds the workbook, stdlib only
├── src/
│   ├── api/ApiClient.ts           # typed wrapper over APIRequestContext (+ report attachments)
│   ├── data/                      # users, products, prices, checkout data
│   ├── fixtures/test-fixtures.ts  # page objects + storageState-backed inventory session
│   ├── matchers/expect.ts         # custom toBeSorted() matcher via expect.extend
│   └── pages/                     # BasePage, Login, Inventory, Cart, Checkout, Menu
├── tests/
│   ├── auth.setup.ts              # one-time UI login; saves .auth/user.json
│   ├── api/                       # users API, auth API
│   └── ui/                        # auth, catalog, cart, checkout, navigation
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Architecture

```mermaid
flowchart LR
    E[MCP browser exploration] --> P[Planner: coverage.plan.md]
    P --> X[Excel: plan, suites, cases, traceability]
    X --> G[Generator: specs per case]
    G --> A[Specs]
    S[setup: login → storageState] --> A
    A --> F[Fixtures]
    F --> O[Page Objects]
    O --> L[getByRole / getByText]
    F --> C[API Client]
    A --> R[HTML / JUnit / Allure]
    A --> H[Healer log]
    I[GitHub Actions] --> A
```

### Auth reuse (storageState)

Authenticated UI tests do **not** log in through the form. A Playwright setup project
(`tests/auth.setup.ts`) signs in once, saves the browser context to `.auth/user.json` (gitignored),
and the `chromium`/`firefox` projects reuse that `storageState`. The login suite opts out explicitly
with an empty `storageState` because it tests the login form itself.

```mermaid
flowchart TD
    A[setup project] -->|login via UI, once| B[.auth/user.json]
    B --> C[chromium project]
    B --> D[firefox project]
    E[SUITE-01 auth tests] -->|test.use empty storageState| F[clean session]
```

## Manual testing workflow

1. **Explore.** Playwright MCP opened saucedemo.com, read credentials from
   `div.login_credentials_wrap-inner`, and mapped login, catalogue, cart, checkout and menu flows.
2. **Plan.** Playwright planner agent produced `specs/coverage.plan.md` with independent scenarios,
   explicit steps, test data and expected results.
3. **Artifacts.** `scripts/generate-manual-artifacts.py` writes the Excel workbook:
   - `Test Plan` — objective, scope, entry/exit criteria, risks, locator policy.
   - `Test Suite` — five suites with priority and automation status.
   - `Test Cases` — 29 cases with ID, preconditions, steps, data, expected result, spec file.
   - `Traceability` — case ID to spec file and test title.
   - `Defect Log` — ready-to-use logging template.
   - `E2E` — four timeboxed charters for out-of-scope areas.
4. **Generate.** Each automated case has a matching test title `TC-*` in `tests/ui`.
5. **Heal.** First Chromium run exposed two bad expectations. `specs/healer-log.md` records both
   root causes and fixes. Plan and Excel were corrected alongside the code.

## Suite map

| Suite ID | Name | Cases | Automated |
| --- | --- | --- | --- |
| SUITE-01 | Authentication | 6 | 6 |
| SUITE-02 | Product catalogue | 6 | 6 |
| SUITE-03 | Cart | 5 | 5 |
| SUITE-04 | Checkout | 8 | 8 |
| SUITE-05 | Session and navigation | 4 | 2 (2 manual/E2E) |

Credentials and demo users live in `src/data/users.ts`. Product names, prices and expected totals
live in `src/data/checkout.ts`.

## Run locally

```bash
npm ci
npx playwright install chromium firefox
npm run typecheck
npm test
```

| Command | Runs |
| --- | --- |
| `npm test` | All suites; headless by default |
| `npm run test:headless` | Explicit headless run (`PW_HEADED=0`) |
| `npm run test:headed` | Visible browser (`PW_HEADED=1`); needs display |
| `npm run ui-mode` | Playwright UI Mode for interactive debugging |
| `npm run test:ui` | UI specs only (runs setup dependency first) |
| `npm run test:api` | API specs only |
| `npm run test:chromium` | Chromium project only (runs setup dependency first) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run artifacts` | Rebuild the Excel workbook |
| `npm run report` | Open the HTML report |

Playwright Test has no `--headless` flag. `playwright.config.ts` reads `PW_HEADED`:
`headless: process.env.PW_HEADED !== '1'`. Both scripts set it explicitly.

Override targets with environment variables:

```bash
BASE_URL=https://staging.example.com API_BASE_URL=https://api.example.com npm test
```

Filter by tag or case ID:

```bash
npx playwright test --grep @smoke
npx playwright test --grep TC-CHK-06
```

## Design decisions

1. **Manual first.** No automated case exists without a written case ID, steps and expected result.
2. **storageState over UI login.** `tests/auth.setup.ts` signs in once and saves `.auth/user.json`;
   browser projects depend on `setup` and reuse the session. Login-form tests opt out with an empty
   storage state.
3. **Fixtures over `beforeEach`.** `loggedInInventory` gives each test a ready authenticated page via
   the saved session, not by re-running the login flow.
4. **Strict POM.** Every locator is `#private` in a page object. Specs call methods such as
   `expectCartCount(1)`, `expectItemNames([...])` and `expectAtCart()`. No `getByRole`, `locator()`,
   `page.goto`, `expect(page)` or `expect()` lives in `tests/ui`.
5. **User-facing locators.** `getByRole`/`getByText` keep page objects readable and resilient to markup refactors.
6. **Class selectors only for scoping.** Product cards and price/name collections have no ARIA role;
   every action inside them still uses `getByRole`.
7. **Boxed steps for POMs.** Key page-object flows use `test.step(..., { box: true })` so reports show
   the action (`Sign in`, `Fill checkout information`) instead of internal locator noise.
8. **Data lives in `src/data`.** Test inputs are readable and reusable; credentials never appear inside specs.
9. **Custom matchers where they read better.** `toBeSorted()` (via `expect.extend`) replaces ad-hoc sort-compare logic.
10. **API payloads attached to reports.** `ApiClient` attaches the response body with `testInfo.attach()` and uses a soft 5xx check so failures are diagnosable without masking the real error.
11. **Retries only in CI.** Local runs fail fast. CI retries twice to absorb public-demo flakiness.
12. **Separate `api` project.** API specs do not launch a browser; CI runs them as a distinct job.

## Current scope

- 24 UI cases × Chromium + Firefox + 6 API tests (+ 1 setup login) = 55 executions per full run.
- 29 manual cases; 27 automated, 2 E2E/manual. Every automated case has a `TC-*` title.
- 4 projects: `setup`, `chromium`, `firefox`, `api`.
- Public targets only; no credentials beyond public demo accounts.

## Honest limitations

- Public demo apps can change without notice. CI retries absorb brief instability, not a redesign.
- Dynamic Catalog demos, `About` navigation and PDF output are E2E/manual only.
- JSONPlaceholder does not persist writes; POST tests verify echo and 201, not database state.
- No SQL coverage yet. No Docker, no database seeding, no visual regression. Deliberate scope:
  readable, runnable evidence of QA skills rather than architecture theatre.
