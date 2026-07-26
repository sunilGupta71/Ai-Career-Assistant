# AWS App Runner Deployment Guide

This guide deploys AI Career Assistant as **two independent AWS App Runner services** — one for the Express backend API, one for the static React frontend — each built from a Docker image pushed to Amazon ECR.

## Prerequisites
- AWS account with permissions for ECR, App Runner, and IAM
- AWS CLI configured (`aws configure`)
- Docker installed locally
- A MongoDB Atlas cluster and connection string
- A Groq API key

## 1. Create ECR repositories

```bash
aws ecr create-repository --repository-name ai-career-assistant-backend
aws ecr create-repository --repository-name ai-career-assistant-frontend
```

## 2. Authenticate Docker to ECR

```bash
aws ecr get-login-password --region <your-region> | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.<your-region>.amazonaws.com
```

## 3. Build & push the backend image

```bash
cd backend
docker build -t ai-career-assistant-backend .
docker tag ai-career-assistant-backend:latest \
  <account-id>.dkr.ecr.<your-region>.amazonaws.com/ai-career-assistant-backend:latest
docker push <account-id>.dkr.ecr.<your-region>.amazonaws.com/ai-career-assistant-backend:latest
```

## 4. Build & push the frontend image

Set `VITE_API_BASE_URL` to the backend's future public App Runner URL (you'll get this in step 6; you can redeploy the frontend once you have it, or use a custom domain decided in advance).

```bash
cd frontend
docker build \
  --build-arg VITE_API_BASE_URL=https://<backend-service>.<region>.awsapprunner.com/api \
  -t ai-career-assistant-frontend .
docker tag ai-career-assistant-frontend:latest \
  <account-id>.dkr.ecr.<your-region>.amazonaws.com/ai-career-assistant-frontend:latest
docker push <account-id>.dkr.ecr.<your-region>.amazonaws.com/ai-career-assistant-frontend:latest
```

## 5. Create the backend App Runner service

Console: **App Runner → Create service → Container registry → Amazon ECR** → select the backend image → **Deployment trigger: Manual** (or Automatic for CI/CD).

**Service settings:**
- Port: `5000`
- CPU / Memory: 1 vCPU / 2 GB (adjust as needed)
- Health check: HTTP, path `/health`

**Environment variables** (Configuration → Environment variables):
```
NODE_ENV=production
PORT=5000
MONGO_URI=<your MongoDB Atlas URI>
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=<different long random string>
JWT_REFRESH_EXPIRES_IN=30d
GROQ_API_KEY=<your Groq API key>
GROQ_MODEL=openai/gpt-oss-120b
CLIENT_URL=<frontend App Runner URL, set after step 7>
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

Never commit these values to git or bake them into the Docker image — App Runner injects them at runtime.

Deploy, then note the generated URL, e.g. `https://abcd1234.us-east-1.awsapprunner.com`.

## 6. Create the frontend App Runner service

Same flow, selecting the frontend image.

**Service settings:**
- Port: `80`
- Health check: HTTP, path `/`

No runtime environment variables are needed for the frontend service — `VITE_API_BASE_URL` is baked into the static build at Docker build time (step 4). If the backend URL changes, rebuild and redeploy the frontend image with the new `--build-arg`.

## 7. Wire CORS

Update the backend service's `CLIENT_URL` environment variable to the frontend's App Runner URL from step 6, then redeploy the backend service so `cors()` allows requests from the live frontend origin.

## 8. HTTPS

App Runner terminates HTTPS automatically at its edge for the default `*.awsapprunner.com` domain — no extra configuration required. To use a custom domain, go to **App Runner → your service → Custom domains** and follow the DNS verification steps; App Runner provisions and renews the certificate automatically via AWS Certificate Manager.

## 9. Verify

```bash
curl https://<backend-service>.<region>.awsapprunner.com/health
```
Expected: `{"status":"ok","uptime":...}`

Open the frontend URL in a browser, register an account, and exercise each feature end-to-end.

## 10. CI/CD (optional)

Set the deployment trigger to **Automatic** and connect App Runner directly to your ECR repository (or GitHub via App Runner's source-code deployment option) so every new image push/commit triggers an automatic redeploy.

## Rollback

App Runner keeps prior deployments; use **App Runner → your service → Activity** to roll back to a previous successful deployment if a new one causes errors.
