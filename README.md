# Playwright Automation – Notes App on AWS

End-to-end test automation framework built with **Playwright + TypeScript**, testing a serverless
Notes web application hosted on **AWS**, with tests running in **AWS CodeBuild** on every push.

## Architecture

```
[1] Developer pushes code ──► [2] GitHub repo
                                   │ webhook
                                   ▼
[4] S3 report bucket ◄── [3] AWS CodeBuild runs Playwright
                                   │
                                   ▼
        Notes App:  CloudFront → S3 (UI)   |   API Gateway → Lambda → DynamoDB   |   Cognito (login)
```

## Repository structure

| Folder | Purpose |
|---|---|
| `infra/` | Terraform – all AWS resources (S3, CloudFront, Cognito, API Gateway, Lambda, DynamoDB, CodeBuild) |
| `app/frontend/` | Notes web UI (React + Vite, TypeScript) |
| `app/backend/` | Notes API (AWS Lambda, TypeScript) |
| `e2e/` | **Playwright test framework** (Page Object Model, fixtures, UI / API / visual / accessibility tests) |
| `buildspecs/` | AWS CodeBuild pipelines – deploy and e2e tests |
| `docs/` | Architecture and test strategy |

## Framework highlights

- Page Object Model with custom Playwright fixtures
- Login once (Cognito) and reuse session via `storageState`
- API tests and API-driven test data setup
- Network mocking with `page.route()` for error scenarios
- Cross-browser (Chromium, Firefox, WebKit), visual comparison, accessibility checks (axe)
- Environment config for dev / stage
- CI in AWS CodeBuild: HTML report to S3, JUnit results in CodeBuild Reports

## Run the tests locally

```bash
cd e2e
npm install
npx playwright install
cp .env.example .env        # then fill in values
npx playwright test
npx playwright show-report
```

## Test report

_Add a screenshot of the HTML report here._
