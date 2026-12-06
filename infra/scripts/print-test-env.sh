#!/usr/bin/env bash
# Prints the e2e/.env settings for the current Terraform environment.
# Usage (from infra/):  ./scripts/print-test-env.sh dev > ../e2e/.env   then add TEST_USER_EMAIL / TEST_USER_PASSWORD
set -euo pipefail
echo "TEST_ENV=${1:-dev}"
echo "BASE_URL=$(terraform output -raw app_url)"
echo "API_URL=$(terraform output -raw api_url)"
echo "COGNITO_CLIENT_ID=$(terraform output -raw user_pool_client_id)"
echo "AWS_REGION=$(aws configure get region || echo ap-south-1)"
echo "TEST_USER_EMAIL="
echo "TEST_USER_PASSWORD="
