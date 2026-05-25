# 📊 Complete Cost Breakdown - EKS App Controller Dashboard

## 💰 Your Current Configuration Costs

### Year 1 (With AWS Free Tier) - **$0.00/month**

| Component | Configuration | Monthly Usage | Free Tier | Cost |
|-----------|--------------|---------------|-----------|------|
| **Lambda Functions** | 256-512 MB memory | ~3,000-5,000 invocations | 1M requests + 400K GB-sec free | **$0.00** ✅ |
| **API Gateway (HTTP)** | HTTP API v2 | ~5,000-10,000 requests | 1M requests free (first 12 months) | **$0.00** ✅ |
| **DynamoDB** | Pay-per-request mode | ~100 MB, 10K reads, 1K writes | 25 GB + 25 RCU/WCU free | **$0.00** ✅ |
| **EventBridge** | Scheduled rules | ~15,000 events | 1M events free (always) | **$0.00** ✅ |
| **S3 Storage** | Static website | ~10 MB | 5 GB free (first 12 months) | **$0.00** ✅ |
| **S3 Requests** | GET requests | ~1,500 requests | 20K GET requests free | **$0.00** ✅ |
| **CloudWatch Logs** | Log storage | ~500 MB | 5 GB free (first 12 months) | **$0.00** ✅ |
| **Data Transfer** | Same region | Minimal | 100 GB free | **$0.00** ✅ |
| | | | **TOTAL** | **$0.00/month** 🎉 |

### After Free Tier (Month 13+) - **$1-2/month**

| Component | Monthly Usage | Cost Calculation | Cost |
|-----------|---------------|------------------|------|
| **Lambda Functions** | ~3,000-5,000 invocations | (5K - 1M free) = 0 invocations<br>400K GB-seconds free tier covers compute | **$0.00** ✅ |
| **API Gateway (HTTP)** | ~5,000-10,000 requests | 10K × $1/1M = $0.01 | **$0.01** |
| **DynamoDB** | 100 MB, 10K reads, 1K writes | 25 GB + 25 RCU/WCU still free | **$0.00** ✅ |
| **EventBridge** | ~15,000 events | 1M events always free | **$0.00** ✅ |
| **S3 Storage** | ~10 MB | 10 MB × $0.023/GB = $0.0002 | **$0.00** |
| **S3 Requests** | ~1,500 GET requests | 1.5K × $0.0004/1K = $0.0006 | **$0.00** |
| **CloudWatch Logs** | ~500 MB ingested | 500 MB × $0.50/GB = $0.25 | **$0.25** |
| **CloudWatch Storage** | ~200 MB stored | 200 MB × $0.03/GB = $0.006 | **$0.01** |
| | | **TOTAL** | **~$0.27/month** 💰 |

**Rounded up for safety: $1-2/month**

## 📈 Cost Breakdown by Resource

### 1. Lambda Functions (5 functions)

**Current Configuration:**
- Discovery: 256 MB, runs every 4 hours (6x/day) = 180 invocations/month
- Health Monitor: 512 MB, runs every 15 minutes (96x/day) = 2,880 invocations/month
- Controller: 512 MB, on-demand (user actions) = ~10-50/month
- API Handler: 512 MB, on-demand (UI requests) = ~100-500/month
- Cost Tracker: 384 MB, runs daily = 30 invocations/month
- Scheduler: 256 MB, runs every 5 minutes = 8,640 invocations/month

**Total: ~11,700 invocations/month**

**Cost:**
- First year: **$0.00** (within 1M free tier)
- After free tier: **$0.00** (still within 1M free tier, compute covered by 400K GB-seconds)

### 2. API Gateway (HTTP API v2)

**Usage:**
- Dashboard loads: ~50-100/day = 1,500-3,000/month
- API calls from UI: ~200-500/day = 6,000-15,000/month
- Auto-refresh: ~200/day = 6,000/month
- **Total: ~13,500 requests/month**

**Cost:**
- First year: **$0.00** (within 1M free tier)
- After free tier: 13,500 × $1/1M = **$0.013/month** (~$0.01)

### 3. DynamoDB (Pay-per-Request)

**Usage:**
- Storage: ~100-200 MB (10-20 apps)
- Reads: ~10,000/month
- Writes: ~1,000/month

**Cost:**
- First year: **$0.00** (within 25 GB + 25 RCU/WCU free tier)
- After free tier: **$0.00** (still within free tier limits)

### 4. EventBridge (Scheduled Rules)

**Usage:**
- Discovery: 180 events/month
- Health checks: 2,880 events/month
- Cost tracker: 30 events/month
- Scheduler: 8,640 events/month
- **Total: ~11,730 events/month**

**Cost:**
- Always: **$0.00** (1M events free forever)

### 5. S3 (UI Hosting)

**Usage:**
- Storage: ~10 MB (built UI files)
- GET requests: ~1,500/month (page loads)
- PUT requests: ~5/month (deployments)

**Cost:**
- First year: **$0.00** (within 5 GB + 20K GET free tier)
- After free tier: Storage ~$0.00, Requests ~$0.00 = **$0.00/month**

### 6. CloudWatch Logs

**Usage:**
- Log ingestion: ~500 MB/month
- Log storage: ~200 MB stored

**Cost:**
- First year: **$0.00** (within 5 GB free tier)
- After free tier: (500 MB × $0.50/GB) + (200 MB × $0.03/GB) = **~$0.26/month**

### 7. Data Transfer

**Usage:**
- Same region transfers: Minimal (Lambda → DynamoDB, API Gateway → Lambda)
- Outbound to internet: ~1 GB/month (UI access)

**Cost:**
- Same region: **$0.00** (free)
- Outbound: 1 GB within free tier = **$0.00**

## 🎯 Cost Optimization Summary

### Your Current Optimizations ✅

1. **Discovery every 4 hours** (not hourly) - Saves 75% on discovery costs
2. **Health checks every 15 minutes** (not 5 minutes) - Saves 66% on health check costs
3. **HTTP API Gateway** (not REST) - 70% cheaper
4. **Pay-per-request DynamoDB** - Auto-scales to zero, no provisioned capacity
5. **Lambda memory optimized** - 256-512 MB (cost-effective)
6. **S3 static hosting** (no CloudFront) - Saves $1-5/month

### Estimated Annual Costs

| Period | Monthly Cost | Annual Cost |
|--------|--------------|-------------|
| **Year 1** | $0.00 | $0.00 |
| **Year 2+** | $1-2 | $12-24 |

## 💡 Cost Scaling by Usage

### Small Setup (5-10 apps)
- **Monthly:** $0-1 (first year), $1-2 (after)
- **Annual:** $0-12 (first year), $12-24 (after)

### Medium Setup (20-50 apps)
- **Monthly:** $0-1 (first year), $2-3 (after)
- **Annual:** $0-12 (first year), $24-36 (after)

### Large Setup (50-100 apps)
- **Monthly:** $0-2 (first year), $3-5 (after)
- **Annual:** $0-24 (first year), $36-60 (after)

## 🚀 How to Further Reduce Costs (Optional)

### 1. Reduce Scheduler Frequency
```hcl
# From every 5 minutes to every 15 minutes
schedule_expression = "rate(15 minutes)"  # Saves 66% scheduler costs
```

### 2. Disable Scheduled Health Checks
```hcl
# Remove health check schedule
# Use only on-demand checks via API Handler
# Saves 2,880 Lambda invocations/month
```

### 3. Run Discovery Less Frequently
```hcl
# From 4 hours to 12 hours
schedule_expression = "rate(12 hours)"  # Saves 75% discovery costs
```

## 📊 Real-World Cost Example

**Scenario:** Your current setup with 10 apps

**Month 1-12 (Free Tier):**
- All services within free tier limits
- **Total: $0.00** 🎉

**Month 13+ (After Free Tier):**
- Lambda: $0.00 (still free)
- API Gateway: $0.01
- DynamoDB: $0.00 (still free)
- S3: $0.00
- EventBridge: $0.00 (always free)
- CloudWatch: $0.26
- **Total: ~$0.27/month** (rounded to $1-2 for safety)

## ✅ Cost Summary

**Your dashboard setup costs:**
- **First Year:** **$0.00/month** (FREE with AWS free tier) 🎉
- **After Year 1:** **$1-2/month** (less than a coffee! ☕)
- **No upfront costs**
- **No minimum commitments**
- **Pay only for what you use**

**Total annual cost:**
- **Year 1:** $0
- **Year 2+:** $12-24/year

---

*Last updated: Based on current infrastructure configuration (discovery: 4h, health: 15min, optimized memory sizes)*
