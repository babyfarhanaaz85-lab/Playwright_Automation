# Infrastructure (Terraform)

```
                    ┌──────────────┐
 Browser ──HTTPS──► │  CloudFront  │──► S3 (private): index.html, JS, config.json
    │               └──────────────┘
    │ sign in
    ├──────────────► Cognito user pool (email + password)
    │ API calls + token
    └──────────────► API Gateway (HTTP API, JWT check) ──► Lambda ──► DynamoDB
```

| Module | Creates |
|---|---|
| `database` | DynamoDB table `notes-app-<env>-notes` (on-demand) |
| `auth` | Cognito user pool + web client, Secrets Manager secret for the test user |
| `frontend` | Private S3 bucket + CloudFront (Origin Access Control, SPA routing) |
| `api` | Lambda (Node 22), HTTP API with Cognito JWT authorizer, CORS, throttling |
| `ci` (optional) | CodeBuild e2e-tests project, GitHub webhook, S3 report bucket (30-day expiry) |

## First deploy (dev)

Run from Git Bash / a terminal with the AWS CLI logged in (`aws configure`) and Terraform ≥ 1.6.

```bash
# 0. One time: a bucket for Terraform state (name must be globally unique)
aws s3 mb s3://<yourname>-notes-app-tfstate --region ap-south-1
aws s3api put-bucket-versioning --bucket <yourname>-notes-app-tfstate --versioning-configuration Status=Enabled
#    then put that bucket name in envs/dev.backend.hcl and envs/stage.backend.hcl

# 1. Build the Lambda
cd app/backend && npm install && npm run build && cd ../../infra

# 2. Create the AWS resources
terraform init -reconfigure -backend-config=envs/dev.backend.hcl
terraform apply -var-file=envs/dev.tfvars

# 3. Upload the web app
./scripts/deploy-frontend.sh

# 4. Create the test user (password: min 10 chars, upper + lower + number)
./scripts/create-test-user.sh testuser@example.com 'ChooseAStrongPassw0rd'

# 5. Settings for the tests
./scripts/print-test-env.sh dev > ../e2e/.env     # then fill in TEST_USER_EMAIL / TEST_USER_PASSWORD
```

Open the `app_url` output in a browser and sign in with the test user.

## Stage

Same steps with `envs/stage.backend.hcl` and `envs/stage.tfvars`.

## Run the tests in AWS CodeBuild (optional)

1. Console → **Developer Tools → Settings → Connections → Create connection** → GitHub →
   install the AWS app on the GitHub account, select only `Playwright_Automation`. Copy the connection ARN.
2. In `envs/dev.tfvars` set `enable_ci = true` and `codeconnections_arn = "<ARN>"`, then `terraform apply` again.
3. Every push that changes `e2e/` or `buildspecs/` now runs the tests. Results: CodeBuild → *Reports*;
   HTML report: the `report_bucket` output.

## Cost (learning use)

DynamoDB, Lambda, API Gateway, CloudFront, S3 and CodeBuild cost cents at this scale.
Secrets Manager is about USD 0.40 per secret per month. Set an AWS Budget alert (e.g. USD 5).

## Tear down

```bash
terraform destroy -var-file=envs/dev.tfvars
```
