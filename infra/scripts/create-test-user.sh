#!/usr/bin/env bash
# Creates the Playwright test user in Cognito and stores its credentials in Secrets Manager.
# Usage (from the infra/ folder, after `terraform apply`):
#   ./scripts/create-test-user.sh testuser@example.com 'StrongPassw0rd'
set -euo pipefail

EMAIL="${1:?email required}"
PASSWORD="${2:?password required (min 10 chars, upper, lower, number)}"

POOL_ID="$(terraform output -raw user_pool_id)"
SECRET_ID="$(terraform output -raw test_user_secret_id)"
REGION="${POOL_ID%%_*}"  # pool ids look like ap-south-1_XXXX

echo "Creating user $EMAIL in pool $POOL_ID ..."
aws cognito-idp admin-create-user \
  --user-pool-id "$POOL_ID" \
  --username "$EMAIL" \
  --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
  --message-action SUPPRESS \
  --region "$REGION" >/dev/null || echo "User may already exist, continuing."

aws cognito-idp admin-set-user-password \
  --user-pool-id "$POOL_ID" \
  --username "$EMAIL" \
  --password "$PASSWORD" \
  --permanent \
  --region "$REGION"

echo "Saving credentials to Secrets Manager secret $SECRET_ID ..."
aws secretsmanager put-secret-value \
  --secret-id "$SECRET_ID" \
  --secret-string "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  --region "$REGION" >/dev/null

echo "Done."
