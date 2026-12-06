# Test Strategy – Notes App

## Scope
| Layer | Tool | Location |
|---|---|---|
| UI end-to-end | Playwright | `e2e/tests/ui` |
| API | Playwright `request` | `e2e/tests/api` |
| Visual regression | `toHaveScreenshot` | `e2e/tests/visual` |
| Accessibility | `@axe-core/playwright` | `e2e/tests/a11y` |

## Environments
- **dev** – runs on every push
- **stage** – nightly regression

## Test data
Created through the API before UI tests and cleaned up afterwards, so tests are independent and can run in parallel.

## Flaky test policy
Retries only in CI (2), traces kept on first retry, flaky tests tagged and fixed within the sprint.

## Reporting
HTML report uploaded to S3, JUnit results visible in CodeBuild Reports.
