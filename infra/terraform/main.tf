terraform {
  required_version = ">= 1.6.0"
}

variable "environment" {
  type    = string
  default = "production"
}

variable "region" {
  type    = string
  default = "us-east-1"
}

# Skeleton for managed Kubernetes (EKS/GKE), RDS PostgreSQL 16 + Read Replica, and ElastiCache Redis
output "cluster_summary" {
  value = "Flutter Arena (${var.environment}) in ${var.region}: EKS/GKE + RDS PG16 (Primary + Read Replica + PgBouncer) + Redis Cluster"
}
