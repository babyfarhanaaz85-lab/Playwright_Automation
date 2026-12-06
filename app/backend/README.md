# Notes App – Backend

One AWS Lambda function (TypeScript, bundled with esbuild) behind an API Gateway HTTP API.
API Gateway checks the Cognito login token before the Lambda runs; the Lambda only sees the user's id.

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | /notes | 200 – list of the user's notes (newest first) | 401 |
| POST | /notes | 201 – created note | 400 (title missing / too long), 401 |
| PUT | /notes/{id} | 200 – updated note | 400, 401, 404 |
| DELETE | /notes/{id} | 204 | 401, 404 |

Note shape: `{ id, title, body, createdAt, updatedAt }`. Title: required, max 100 chars. Body: max 2000 chars.

```bash
npm install
npm run build        # creates dist/index.js, which Terraform deploys
```
