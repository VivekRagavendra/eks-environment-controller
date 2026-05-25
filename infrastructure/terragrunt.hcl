# Terragrunt configuration
# All values are loaded from config/config.yaml

# Load config using Python script
locals {
  # Try to load config using Python script, fallback to defaults
  config_json = try(
    jsondecode(run_cmd("--terragrunt-quiet", "python3", "${get_parent_terragrunt_dir()}/scripts/load-config.py")),
    {}
  )
  
  # Extract values with defaults
  aws_account_id = try(local.config_json.aws.account_id, "YOUR_AWS_ACCOUNT_ID")
  aws_region = try(local.config_json.aws.region, "us-east-1")
  eks_cluster_name = try(local.config_json.eks.cluster_name, "YOUR_EKS_CLUSTER_NAME")
  dynamodb_table_name = try(local.config_json.dynamodb.table_name, "YOUR_DYNAMODB_TABLE")
  project_name = try(local.config_json.project.name, "eks-app-controller")
  lambda_runtime = try(local.config_json.lambda.runtime, "python3.11")
  discovery_schedule = try(local.config_json.eventbridge.discovery_schedule, "rate(4 hours)")
  health_check_schedule = try(local.config_json.eventbridge.health_check_schedule, "rate(15 minutes)")
}

# Generate OpenTofu provider configuration
generate "provider" {
  path      = "provider.tf"
  if_exists = "overwrite_terragrunt"
  contents  = <<EOF
terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
  }
}

provider "aws" {
  region = var.aws_region
}
EOF
}

# Remote state configuration (local for now)
# For production, uncomment and configure S3 backend below

# Inputs passed to OpenTofu - loaded from config/config.yaml
inputs = {
  aws_region       = local.aws_region
  eks_cluster_name = local.eks_cluster_name
  project_name     = local.project_name
  lambda_runtime   = local.lambda_runtime
  
  # EventBridge schedules (cost-optimized)
  discovery_schedule = local.discovery_schedule
  health_check_schedule = local.health_check_schedule
}

# Cost Optimization Settings (MINIMAL COST):
# - Lambda functions: 256-384 MB memory (cost-optimized)
# - Discovery: every 4 hours (6x/day) - can trigger manually when needed
# - Health checks: every 15 minutes (96x/day) - API Handler performs live checks on every request
# - Total Lambda invocations: ~3K/month (well within 1M free tier)
# - Expected cost: $0/month (first year), $0-1/month (after free tier)
# Note: Dashboard auto-refreshes every 5s with live API checks - no need for frequent scheduled health checks

# Skip dependency optimization
skip = false

# Prevent accidental destroy (set to true after initial deployment)
prevent_destroy = false
