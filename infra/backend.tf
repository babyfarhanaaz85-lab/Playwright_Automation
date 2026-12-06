# Terraform state lives in S3. The bucket name is supplied per environment:
#   terraform init -reconfigure -backend-config=envs/dev.backend.hcl
terraform {
  backend "s3" {}
}
