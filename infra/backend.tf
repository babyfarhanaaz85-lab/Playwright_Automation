# Terraform state is stored in S3. Create the bucket once by hand, then fill in the name.
terraform {
  backend "s3" {
    bucket = "CHANGE-ME-tfstate-bucket"
    key    = "playwright-notes-app/terraform.tfstate"
    region = "ap-south-1"
  }
}
