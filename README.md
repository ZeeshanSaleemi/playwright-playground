# Playwright Test Automation Playground

An end-to-end test automation project built with **Playwright** and **TypeScript**, using the **Page Object Model (POM)** pattern to keep tests clean, maintainable, and scalable.

---

## What This Project Does

This project automates UI, auth, and link-integrity tests against a locally served news website. It covers:

- Verifying page titles and article card rendering
- Navigation link behaviour
- Footer link reachability (HTTP status checks)
- Internal link format validation
- Login and signup flows (form validation, success/error states, session storage)
- API testing against two public APIs (status codes, data shape, filtering, negative and edge cases, permission checks)

---

## Tech Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) | Browser automation & test runner |
| TypeScript | Typed test code |
| Node.js | Local web server (`serve.js`) |
| Allure | Test reporting (`allure-playwright`) |
| Page Object Model | Test architecture pattern |
| GitHub Actions | CI/CD pipeline |

---

## Project Structure

```
playwright-playground/
├── .github/workflows/
│   └── playwright.yml          # CI pipeline (runs on PRs to main only)
├── pages/
│   ├── AuthPage.ts             # Abstract base class for login/signup pages
│   ├── HomePage.ts             # Page object for the homepage
│   ├── LoginPage.ts            # Page object for login (extends AuthPage)
│   ├── SignupPage.ts           # Page object for signup (extends AuthPage)
│   └── FooterPage.ts           # Page object for footer interactions
├── tests/
│   ├── api.spec.ts             # API tests (JSONPlaceholder)
│   ├── api-auth.spec.ts        # API login & permission tests (Restful Booker)
│   ├── homepage.spec.ts        # Homepage UI tests
│   ├── links.spec.ts           # Footer & internal link validation tests
│   ├── login.spec.ts           # Login flow tests
│   └── signup.spec.ts          # Signup flow tests
├── demo-tests/
│   └── sample-results.spec.ts  # Demo tests (pass/fail/skip/flaky examples)
├── dummy-site/                 # Static news website served locally
├── playwright.config.ts        # Main Playwright configuration
├── playwright.demo.config.ts   # Demo configuration (targets demo-tests/)
└── serve.js                    # Local static file server (port 3000)
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm

---

## Getting Started

**1. Clone the repository**

```bash
git clone <your-repo-url>
cd playwright-playground
```

**2. Install dependencies**

```bash
npm ci
```

**3. Install Playwright browsers**

```bash
npx playwright install --with-deps chromium
```

---

## Running the Tests

> The local web server (`serve.js`) starts automatically before tests run and shuts down after — no manual server step needed.

**Run all tests**

```bash
npm test
```

**Run tests by tag**

```bash
npm run test:smoke
npm run test:regression
npm run test:auth
npm run test:navigation
npm run test:api        # all API tests (both API test files)
npm run test:security   # API security tests (login, permissions, SQL injection, error leaks)
```

**Run tests in headed mode**

```bash
npm run test:headed
```

**Run a specific test file**

```bash
npx playwright test tests/homepage.spec.ts
npx playwright test tests/login.spec.ts
npx playwright test tests/signup.spec.ts
npx playwright test tests/links.spec.ts
```

**Run demo tests**

```bash
npm run test:demo
```

**View the HTML report**

```bash
npm run report
```

**Allure reporting (main tests)**

```bash
npm run allure:generate   # generate report from allure-results/
npm run allure:open       # open the generated report
npm run allure:report     # generate + open in one command
npm run allure:clean      # delete allure-results/
```

**Allure reporting (demo tests)**

```bash
npm run demo:allure:generate   # generate report from allure-results-demo/
npm run demo:allure:open       # open the generated report
npm run demo:allure:report     # generate + open in one command
npm run demo:clean             # delete allure-results-demo/
```

---

## Playwright Projects

`playwright.config.ts` defines two projects. `npm test` runs both.

| Project | What It Runs | Base URL |
|---|---|---|
| `chromium` | All UI test files, using Desktop Chrome settings | `http://localhost:3000` (local site) |
| `api` | `api.spec.ts` and `api-auth.spec.ts` | `https://jsonplaceholder.typicode.com` |

The `api` project has its own `baseURL` because the tests in `api.spec.ts` use short paths such as `/posts/1`. With the default `baseURL`, those requests would go to the local news site instead of the API.

`api-auth.spec.ts` calls a different API (`https://restful-booker.herokuapp.com`) using full URLs, so it doesn't depend on the `baseURL`.

Run a single project:

```bash
npx playwright test --project=chromium
npx playwright test --project=api
```

---

## AI-assisted testing (optional)

Playwright MCP lets an AI assistant such as Claude Code open and look at the app in a browser (requires Claude Code to be installed).

```bash
claude mcp add playwright -- npx @playwright/mcp@latest
```

This setup is local to each laptop and is not stored in this repo, so each person runs the command themselves.

While learning, keep Claude Code in manual permission mode (so it asks before editing files or running commands), and start the local site with `node serve.js` before asking it to look at the app. It is only for exploring and drafting: any test the AI writes must be reviewed and run by a person before it is committed.

Playwright also ships three optional test agents: a planner (explores a page and writes a test plan), a generator (turns an approved plan into tests) and a healer (diagnoses failing tests). They need Playwright 1.56 or newer. To add them locally:

```bash
npx playwright init-agents --loop=claude
```

This creates local files (`.mcp.json`, `specs/`, `tests/seed.spec.ts`, `.claude/agents/`). Do not commit them as they are; the seed file is an empty placeholder and would run in the test suite. Use the agents one at a time: approve the plan before generating tests, and never let the healer change an assertion just to make a test pass. Review and run everything they produce before committing it.

---

## Page Object Model

This project follows the **Page Object Model (POM)** pattern — each page has a dedicated class that encapsulates its locators and interactions. Tests never define selectors directly; they call methods on page objects instead.

**Benefits:**
- Selectors are defined once and reused across all tests
- If the UI changes, you update one class — not every test
- Tests read like plain English, making them easier to maintain

**POM Hierarchy:**

```
AuthPage (abstract base)
├── LoginPage   ← used by tests/login.spec.ts
└── SignupPage  ← used by tests/signup.spec.ts

HomePage        ← used by tests/homepage.spec.ts
FooterPage      ← used by tests/links.spec.ts
```

---

## Test Coverage

| Test File | What It Tests |
|---|---|
| `homepage.spec.ts` | Title, article cards, navigation links, link format |
| `links.spec.ts` | Footer link reachability (HTTP), internal link format |
| `login.spec.ts` | Login form, masked password field, success redirect, error states, session storage |
| `signup.spec.ts` | Signup form, success redirect, all validation error states |
| `api.spec.ts` | JSONPlaceholder API: status codes, data shape, filtering, creating a post, negative and edge cases, SQL injection and error-leak checks |
| `api-auth.spec.ts` | Restful Booker API: valid and invalid login, deleting a booking with and without a token |
| `sample-results.spec.ts` | Demo: passing, failing, skipped, and flaky test examples |

---

## Reporting

| Report | Location | How to Generate |
|---|---|---|
| HTML Report | `playwright-report/` | Auto-generated after `npm test` |
| Allure Report | `allure-report/` | `npm run allure:report` |
| Demo Allure Report | `allure-report-demo/` | `npm run demo:allure:report` |

---

## CI/CD

Tests run automatically on every pull request targeting `main` via GitHub Actions (`.github/workflows/playwright.yml`).

The pipeline:
1. Checks out code
2. Sets up Node.js 20
3. Installs dependencies via `npm ci`
4. Installs Chromium with system dependencies
5. Runs all Playwright tests
6. Uploads the HTML report as a downloadable artifact (retained for 30 days)

The runner is pinned to `ubuntu-24.04` because `ubuntu-latest` moved to a version Playwright doesn't support yet.

> The API tests call two external public APIs (JSONPlaceholder and Restful Booker), so CI can occasionally fail because of a network problem or an API outage rather than a bug in this project. If only API tests failed, try re-running the job first.

---

## Contributing

1. Create a branch from `main`
2. Commit your changes, push the branch, and open a pull request to `main`
3. Wait for CI to pass (green)
4. Squash and merge the pull request
5. Delete the branch

> **Windows PowerShell:** put quotes around tags, because `@` is a special character there: `npx playwright test --grep "@smoke"`. Or use the npm scripts, such as `npm run test:smoke`.
