locals {
  name = "${var.project_name}-${var.environment}"
}

module "database" {
  source = "./modules/database"
  name   = local.name
}

module "auth" {
  source = "./modules/auth"
  name   = local.name
}

module "frontend" {
  source = "./modules/frontend"
  name   = local.name
}

module "api" {
  source              = "./modules/api"
  name                = local.name
  table_name          = module.database.table_name
  table_arn           = module.database.table_arn
  user_pool_client_id = module.auth.user_pool_client_id
  issuer_url          = module.auth.issuer_url
  lambda_source_file  = "${path.root}/../app/backend/dist/index.js"
  cors_origins        = [module.frontend.url, var.local_dev_origin]
}

# Runtime settings read by the web app at start-up.
resource "aws_s3_object" "app_config" {
  bucket        = module.frontend.bucket_name
  key           = "config.json"
  content_type  = "application/json"
  cache_control = "no-store"
  content = jsonencode({
    region           = var.region
    userPoolClientId = module.auth.user_pool_client_id
    apiUrl           = module.api.api_url
  })
}

module "ci" {
  source              = "./modules/ci"
  count               = var.enable_ci ? 1 : 0
  name                = local.name
  environment         = var.environment
  github_repo_url     = var.github_repo_url
  codeconnections_arn = var.codeconnections_arn
  base_url            = module.frontend.url
  api_url             = module.api.api_url
  user_pool_client_id = module.auth.user_pool_client_id
}
