variable "region" {
  description = "AWS region for all resources"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Environment name: dev or stage"
  type        = string
  validation {
    condition     = contains(["dev", "stage"], var.environment)
    error_message = "environment must be dev or stage."
  }
}

variable "project_name" {
  type    = string
  default = "notes-app"
}

variable "local_dev_origin" {
  description = "Origin allowed by the API for running the frontend locally"
  type        = string
  default     = "http://localhost:5173"
}

# ---- CI (optional) ----
variable "enable_ci" {
  description = "Create the CodeBuild e2e-tests project and report bucket"
  type        = bool
  default     = false
}

variable "github_repo_url" {
  description = "HTTPS URL of the GitHub repo (used when enable_ci = true)"
  type        = string
  default     = "https://github.com/babyfarhanaaz85-lab/Playwright_Automation.git"
}

variable "codeconnections_arn" {
  description = "ARN of an AVAILABLE AWS CodeConnections (GitHub) connection, created in the console"
  type        = string
  default     = ""
}
