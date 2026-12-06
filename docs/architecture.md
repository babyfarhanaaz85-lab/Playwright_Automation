# Architecture

See the diagrams in the [main README](../README.md) and [infra/README.md](../infra/README.md).

## Request flow

```
[1] User opens the app URL → CloudFront serves index.html + JS from a private S3 bucket
[2] App reads /config.json (Cognito client id, API URL) – written by Terraform per environment
[3] User signs in → Cognito returns an ID token (stored in localStorage)
[4] App calls the API with "Authorization: Bearer <token>"
[5] API Gateway checks the token (JWT authorizer) → Lambda → DynamoDB (notes stored per user)
```
