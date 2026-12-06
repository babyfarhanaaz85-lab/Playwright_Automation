output "user_pool_id" {
  value = aws_cognito_user_pool.this.id
}

output "user_pool_arn" {
  value = aws_cognito_user_pool.this.arn
}

output "user_pool_client_id" {
  value = aws_cognito_user_pool_client.web.id
}

output "issuer_url" {
  value = "https://cognito-idp.${data.aws_region.current.name}.amazonaws.com/${aws_cognito_user_pool.this.id}"
}

output "test_user_secret_id" {
  value = aws_secretsmanager_secret.test_user.name
}

output "test_user_secret_arn" {
  value = aws_secretsmanager_secret.test_user.arn
}
