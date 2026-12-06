locals {
  name = "${var.project_name}-${var.environment}"
}

# Uncomment each module as it is built.

# module "database" {
#   source = "./modules/database"
#   name   = local.name
# }

# module "auth" {
#   source = "./modules/auth"
#   name   = local.name
# }

# module "api" {
#   source         = "./modules/api"
#   name           = local.name
#   table_name     = module.database.table_name
#   user_pool_arn  = module.auth.user_pool_arn
# }

# module "frontend" {
#   source = "./modules/frontend"
#   name   = local.name
# }

# module "ci" {
#   source = "./modules/ci"
#   name   = local.name
# }
