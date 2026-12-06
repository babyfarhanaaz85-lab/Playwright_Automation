# Notes App – Frontend

React + Vite + TypeScript. Signs in with Amazon Cognito and calls the Notes API.

## Run locally

```bash
npm install
cp public/config.example.json public/config.json   # fill in values from `terraform output`
npm run dev                                        # http://localhost:5173
```

## Runtime configuration

The app reads `/config.json` at start-up. In AWS, Terraform writes this file into the S3 bucket,
so the same build works for dev and stage.

## Testability conventions

Every interactive element has an accessible name (label, button text or `aria-label`) or a
`data-testid`, so Playwright tests use `getByRole` / `getByLabel` / `getByTestId` and never CSS classes.
