variable "region" {
  type    = string
  default = "ap-south-1"
}

variable "environment" {
  description = "dev or stage"
  type        = string
}

variable "project_name" {
  type    = string
  default = "notes-app"
}
