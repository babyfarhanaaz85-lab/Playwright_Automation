# Test Strategy – Notes App

## Scope
| Layer | Tool | Location |
|---|---|---|
| UI end-to-end | Playwright | `e2e/tests/ui` |
| API | Playwright `request` | `e2e/tests/api` |
| Visual regression | `toHaveScreenshot` | `e2e/tests/visual` |
| UI with mocked API | `page.route()` | `e2e/tests/ui/notes-mocked.spec.ts` |
| Accessibility | `@axe-core/playwright` | `e2e/tests/a11y` |

## Environments
- **dev** – runs on every push
- **stage** – nightly regression

## Test data
Created through the API before UI tests and cleaned up afterwards (fixtures `existingNote`, `testPrefix`).
Every test uses a unique title prefix, so tests are independent and can run in parallel.

## Local runs without AWS
`app/mock-server` imitates Cognito and the Notes API (same status codes and messages), so the full suite runs on a laptop.

## Flaky test policy
Retries only in CI (2), traces kept on first retry, flaky tests tagged and fixed within the sprint.

## Reporting
HTML report uploaded to S3, JUnit results visible in CodeBuild Reports.

## Visual baselines
Screenshots differ between operating systems, so baselines are stored per platform
(e.g. `notes-page-chromium-linux.png`). Generate them on the CI platform before enabling `@visual` in CI.
