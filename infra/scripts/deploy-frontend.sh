#!/usr/bin/env bash
# Builds the web app and uploads it to the S3 bucket behind CloudFront.
# Usage (from the infra/ folder, after `terraform apply`):  ./scripts/deploy-frontend.sh
set -euo pipefail

BUCKET="$(terraform output -raw frontend_bucket)"
DIST_ID="$(terraform output -raw cloudfront_distribution_id)"
URL="$(terraform output -raw app_url)"

pushd ../app/frontend >/dev/null
npm ci
npm run build
# config.json is managed by Terraform, so never delete or overwrite it here.
aws s3 sync dist/ "s3://$BUCKET" --delete --exclude config.json
popd >/dev/null

aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*" >/dev/null
echo "Deployed. Open $URL (CloudFront may take a minute to refresh)."
