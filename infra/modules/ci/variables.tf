variable "name" {
  type = string
}

variable "environment" {
  type = string
}

variable "github_repo_url" {
  type = string
}

variable "codeconnections_arn" {
  description = "AVAILABLE AWS CodeConnections connection to GitHub"
  type        = string
  validation {
    condition     = length(var.codeconnections_arn) > 0
    error_message = "Set codeconnections_arn when enable_ci = true."
  }
}

variable "base_url" {
  type = string
}

variable "api_url" {
  type = string
}

variable "user_pool_client_id" {
  type = string
}
