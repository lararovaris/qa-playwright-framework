# QA Playwright Framework

[![Playwright tests](https://github.com/lararovaris/qa-playwright-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/lararovaris/qa-playwright-framework/actions/workflows/playwright.yml)

A production-style test automation framework built with **Playwright + TypeScript**, covering **E2E (UI), API and accessibility (WCAG 2.2 AA)** testing, running on **GitHub Actions** with a published HTML report.

It is written the way I set up quality for a product team: a clear test strategy first, then automation that is fast, deterministic and easy for any engineer to extend.

> 📊 **Latest test report:** https://lararovaris.github.io/qa-playwright-framework/

## At a glance

| | |
|---|---|
| **Stack** | Playwright, TypeScript, axe-core, GitHub Actions |
| **Test types** | E2E UI · REST API (functional + contract) · Accessibility (WCAG 2.2 AA) · Keyboard navigation |
| **Browsers** | Chromium, Firefox, mobile emulation (Pixel 7, smoke set) |
| **Suite** | 36 test cases (52 runs across browsers), full run in ~15 s locally, parallel |
| **Stability** | E2E suite run 5× in a row with 0 flaky failures before each release |
| **CI** | Every push and PR, plus a weekday nightly regression; JUnit, HTML report, traces/videos on failure |

## Test strategy

The system under test is a small medical-supplies shop (`demo-app/`) shipped inside the repo, so the suite is deterministic and never depends on third-party demo sites. Point the suite at any deployed environment with `BASE_URL=https://staging.example.com npm test`.

**Pyramid, not ice-cream cone.** Business rules (stock limits, quantity validation, required fields, auth) are tested at the **API layer**, which is fast and precise. The **UI layer** covers only the critical user journeys (login, cart, checkout) plus what only a browser can prove: rendering, navigation and state in the page.

**Independent tests.** Each UI test gets a fresh session created through the API (`loggedInPage` fixture), so tests never depend on each other or on order, and the UI login is tested once, explicitly, in `login.spec.ts`.

**Accessibility as a quality gate.** Every key page is scanned with axe-core against WCAG 2.0/2.1/2.2 A and AA. Any violation fails the build, with the full axe report attached for triage. This matters for EU products under the **European Accessibility Act** (in force since June 2025).

> 🐞 **Real catch:** while building this suite the a11y gate failed on the products page with `label-content-name-mismatch` (WCAG 2.5.3, *Label in Name*): the button said "Add to cart" but its accessible name was "Add Stethoscope Pro to cart", which breaks voice-control users ("click Add to cart" does nothing). Fixed in the app, and the gate now prevents regressions.

**What is deliberately *not* automated.** Visual design review, exploratory testing and real screen-reader walkthroughs stay manual: automation catches regressions, people find new problems.

**Flakiness policy.** No fixed `waitForTimeout`. Web-first assertions only. Retries are enabled only in CI and reported as *flaky*, never hidden, and `forbidOnly` blocks a stray `test.only` from passing CI.

## Project structure

```
├── demo-app/            # System under test: dependency-free Node shop + REST API
├── pages/               # Page Object Model (BasePage + one class per page)
├── fixtures/test.ts     # Custom fixtures: page objects + API-authenticated session
├── data/                # Test data (users, customers)
├── tests/
│   ├── e2e/             # UI journeys: login, cart, checkout
│   ├── api/             # Auth, products contract, cart & orders business rules
│   └── a11y/            # axe-core WCAG 2.2 AA scans + keyboard navigation
├── playwright.config.ts # Projects per layer/browser, reporters, web server
└── .github/workflows/   # CI pipeline + report publishing to GitHub Pages
```

## Running locally

```bash
npm ci
npx playwright install chromium firefox
npm test               # everything (starts the demo app automatically)
npm run test:api       # API layer only
npm run test:e2e       # UI on Chromium + Firefox
npm run test:a11y      # accessibility
npm run test:smoke     # @smoke tagged critical paths
npm run report         # open the last HTML report
```

## Conventions

- **Locators:** user-facing first (`getByRole`, `getByLabel`), `data-test` ids as fallback. No CSS/XPath tied to layout.
- **Tags:** `@smoke` marks the critical paths that also run on mobile emulation.
- **Data-driven negatives:** invalid inputs are table-driven (`for … of`) so adding a case is one line.
- **One assertion focus per test,** with names that read as requirements.

## About me

Lara Rovaris, Senior QA / QA Lead with 14 years in QA, across healthcare tech, connected-fleet telemetry and web/mobile products. Based in Spain, open to remote.
[LinkedIn](https://www.linkedin.com/in/lara-souza-rovaris)
