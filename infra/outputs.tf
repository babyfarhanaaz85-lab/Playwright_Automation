# Values needed by the Playwright tests (.env) and the deploy scripts.

output "app_url" {
  description = "BASE_URL for the tests"
  value       = module.frontend.url
}

output "api_url" {
  description = "API_URL for the tests"
  value       = module.api.api_url
}

output "user_pool_id" {
  value = module.auth.user_pool_id
}

output "user_pool_client_id" {
  description = "COGNITO_CLIENT_ID for the tests"
  value       = module.auth.user_pool_client_id
}

output "frontend_bucket" {
  value = module.frontend.bucket_name
}

output "cloudfront_distribution_id" {
  value = module.frontend.distribution_id
}

output "test_user_secret_id" {
  value = module.auth.test_user_secret_id
}

output "report_bucket" {
  value = var.enable_ci ? module.ci[0].report_bucket : null
}
