output "report_bucket" {
  value = aws_s3_bucket.reports.bucket
}

output "project_name" {
  value = aws_codebuild_project.e2e.name
}
