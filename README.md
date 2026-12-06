# Playwright Automation – Notes App on AWS

End-to-end test automation framework built with **Playwright + TypeScript**, testing a serverless
**Notes** web application on **AWS**, with tests running in **AWS CodeBuild** on every push.

## Architecture

```
[1] Push to GitHub ──► [2] AWS CodeBuild runs Playwright ──► [3] Report: CodeBuild Reports + S3
                                     │
                                     ▼
   Notes App:  CloudFront → S3 (React UI)   ·   Cognito (sign in)   ·   API Gateway → Lambda → DynamoDB
```

## Repository structure

| Folder | Purpose |
|---|---|
| [`e2e/`](e2e) | **Playwright framework** – page objects, fixtures, UI / API / mocked / visual / accessibility tests |
| [`app/frontend/`](app/frontend) | Notes web UI – React + Vite + TypeScript |
| [`app/backend/`](app/backend) | Notes REST API – AWS Lambda (TypeScript) |
| [`app/mock-server/`](app/mock-server) | Local stand-in for Cognito + API, to run everything without AWS |
| [`infra/`](infra) | Terraform – all AWS resources, dev and stage |
| [`buildspecs/`](buildspecs) | AWS CodeBuild pipelines (e2e tests, deploy) |
| [`docs/`](docs) | Test strategy |

## Test coverage (27 tests)

| Area | What is tested |
|---|---|
| Login | valid sign-in, wrong password, disabled button, protected route redirect, sign-out |
| Notes UI | create, persist after reload, edit, delete, search, validation, cancel |
| Notes UI – mocked API | API failure message, empty state, list rendering, expired session |
| API | full CRUD, validation (400), not found (404), missing / invalid token (401) |
| Visual | notes page and login page screenshots |
| Accessibility | axe WCAG 2 A/AA checks on login and notes pages |

## Framework design

- **Page Object Model** (`e2e/pages`) with **custom fixtures** (`e2e/fixtures`) – tests ask for `notesPage`, `notesApi`, `existingNote`…
- **Log in once** in a setup project and reuse the session (`storageState`) in every test
- **API-driven test data**: data is created through the API before UI tests and **cleaned up automatically** afterwards
- **Network mocking** with `page.route()` for error and edge cases
- Unique test data per test → safe **parallel** runs
- Settings from `.env` locally, from CodeBuild + **Secrets Manager** in CI
- Retries, trace on first retry, screenshots and video on failure, HTML + JUnit reports

## Run the tests

### Option A – against AWS (dev)
Deploy with [`infra/README.md`](infra/README.md), then:
```bash
cd e2e
npm install
npx playwright install
npm run test:chromium        # or: npm test (all browsers), npm run test:smoke, npm run test:api
npm run report
```

### Option B – fully local, no AWS needed
```bash
# terminal 1 – mock Cognito + API
node app/mock-server/server.mjs

# terminal 2 – the web app
cd app/frontend
npm install
echo '{"region":"ap-south-1","userPoolClientId":"local","apiUrl":"http://localhost:4000","cognitoEndpoint":"http://localhost:4000/"}' > public/config.json
npm run build && npx vite preview --port 4173

# terminal 3 – the tests (use the "Local mode" values from e2e/.env.example in e2e/.env)
cd e2e
npm install && npx playwright install
npm run test:chromium
```

## Test report

_Add a screenshot of the HTML report here._
