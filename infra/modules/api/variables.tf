variable "name" {
  type = string
}

variable "table_name" {
  type = string
}

variable "table_arn" {
  type = string
}

variable "user_pool_client_id" {
  type = string
}

variable "issuer_url" {
  type = string
}

variable "lambda_source_file" {
  description = "Built Lambda bundle (run `npm run build` in app/backend first)"
  type        = string
}

variable "cors_origins" {
  type = list(string)
}
