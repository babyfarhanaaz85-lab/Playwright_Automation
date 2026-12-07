data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

locals {
  test_user_secret_name = "${var.name}/test-user"
  test_user_secret_arn  = "arn:aws:secretsmanager:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:secret:${local.test_user_secret_name}-*"
}

# ---------- Report bucket ----------
resource "aws_s3_bucket" "reports" {
  bucket_prefix = "${var.name}-pw-reports-"
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "reports" {
  bucket                  = aws_s3_bucket.reports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "reports" {
  bucket = aws_s3_bucket.reports.id
  rule {
    id     = "expire-old-reports"
    status = "Enabled"
    filter {}
    expiration {
      days = 30
    }
  }
}

# ---------- IAM role for CodeBuild ----------
data "aws_iam_policy_document" "assume_codebuild" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["codebuild.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "codebuild" {
  name               = "${var.name}-e2e-codebuild"
  assume_role_policy = data.aws_iam_policy_document.assume_codebuild.json
}

data "aws_iam_policy_document" "codebuild" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["arn:aws:logs:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:log-group:/aws/codebuild/*"]
  }

  statement {
    sid       = "ReportArtifacts"
    actions   = ["s3:PutObject", "s3:GetObject", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.reports.arn, "${aws_s3_bucket.reports.arn}/*"]
  }

  statement {
    sid = "TestReports"
    actions = [
      "codebuild:CreateReportGroup",
      "codebuild:CreateReport",
      "codebuild:UpdateReport",
      "codebuild:BatchPutTestCases",
      "codebuild:BatchPutCodeCoverages",
    ]
    resources = ["arn:aws:codebuild:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:report-group/*"]
  }

  statement {
    sid       = "GitHubConnection"
    actions   = ["codeconnections:UseConnection", "codeconnections:GetConnectionToken", "codestar-connections:UseConnection", "codestar-connections:GetConnectionToken"]
    resources = [var.codeconnections_arn]
  }

  statement {
    sid       = "TestUserSecret"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [local.test_user_secret_arn]
  }
}

resource "aws_iam_role_policy" "codebuild" {
  name   = "e2e-codebuild"
  role   = aws_iam_role.codebuild.id
  policy = data.aws_iam_policy_document.codebuild.json
}

# ---------- GitHub access through CodeConnections ----------
resource "aws_codebuild_source_credential" "github" {
  auth_type   = "CODECONNECTIONS"
  server_type = "GITHUB"
  token       = var.codeconnections_arn
}

# ---------- CodeBuild project ----------
resource "aws_codebuild_project" "e2e" {
  name          = "${var.name}-e2e-tests"
  description   = "Runs the Playwright tests against ${var.environment}"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 30

  source {
    type            = "GITHUB"
    location        = var.github_repo_url
    buildspec       = "buildspecs/e2e-tests.yml"
    git_clone_depth = 1
    # Show a pass/fail check on the GitHub commit and pull request.
    report_build_status = true
  }

  environment {
    compute_type = "BUILD_GENERAL1_SMALL"
    image        = "aws/codebuild/standard:7.0"
    type         = "LINUX_CONTAINER"

    environment_variable {
      name  = "TEST_ENV"
      value = var.environment
    }
    environment_variable {
      name  = "BASE_URL"
      value = var.base_url
    }
    environment_variable {
      name  = "API_URL"
      value = var.api_url
    }
    environment_variable {
      name  = "COGNITO_CLIENT_ID"
      value = var.user_pool_client_id
    }
    environment_variable {
      name  = "TEST_USER_SECRET_ID"
      value = local.test_user_secret_name
    }
  }

  artifacts {
    type           = "S3"
    location       = aws_s3_bucket.reports.bucket
    name           = "playwright-report"
    namespace_type = "BUILD_ID"
    packaging      = "NONE"
  }

  logs_config {
    cloudwatch_logs {
      group_name = "/aws/codebuild/${var.name}-e2e-tests"
    }
  }

  depends_on = [aws_codebuild_source_credential.github]
}

# Run the tests when test code changes: on pull requests, and on pushes to main.
# Feature-branch pushes are left out so one commit in an open PR runs once, not twice.
resource "aws_codebuild_webhook" "e2e" {
  project_name = aws_codebuild_project.e2e.name
  build_type   = "BUILD"

  filter_group {
    filter {
      type    = "EVENT"
      pattern = "PULL_REQUEST_CREATED, PULL_REQUEST_UPDATED, PULL_REQUEST_REOPENED"
    }
    filter {
      type    = "FILE_PATH"
      pattern = "^(e2e|buildspecs)/.*"
    }
  }

  filter_group {
    filter {
      type    = "EVENT"
      pattern = "PUSH"
    }
    filter {
      type    = "HEAD_REF"
      pattern = "^refs/heads/main$"
    }
    filter {
      type    = "FILE_PATH"
      pattern = "^(e2e|buildspecs)/.*"
    }
  }
}
