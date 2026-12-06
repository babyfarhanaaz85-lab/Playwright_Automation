# Local mock backend

Stands in for **Amazon Cognito** and the **Notes API** so the app and the Playwright suite can run
on a laptop with no AWS account. Same routes, status codes and error messages as the real Lambda.

```bash
node app/mock-server/server.mjs      # http://localhost:4000
```

Default test user: `testuser@example.com` / `Passw0rd-Local`
(override with `MOCK_USER_EMAIL` / `MOCK_USER_PASSWORD`).

Point the frontend at it with `public/config.json`:

```json
{ "region": "ap-south-1", "userPoolClientId": "local", "apiUrl": "http://localhost:4000", "cognitoEndpoint": "http://localhost:4000/" }
```
