# Cloud-Native Microservices DevOps E-Commerce Platform

A complete university final-year DevOps lab project for a fictional E-Commerce platform. It demonstrates microservices, Docker, Kubernetes, Jenkins, GitHub Actions, Git Flow, monitoring, RBAC, autoscaling, rolling updates, rollback, and canary/blue-green deployment concepts.

## Project Overview

CloudShop is a cloud-native E-Commerce platform built with a React frontend and Node.js/Express backend microservices. Each service is independently buildable, testable, containerized, deployable, scalable, and observable.

## Architecture Diagram

```text
User Browser
   |
   v
React Frontend / Nginx
   |
   +--> User Service -------- MongoDB users DB
   +--> Product Service ----- MongoDB products DB
   +--> Order Service ------- MongoDB orders DB
              |
              +--> Product Service inventory reservation
              +--> RabbitMQ order.created event
                         |
                         v
                  Notification Service

Prometheus scrapes /metrics from services
Grafana visualizes Prometheus metrics
Kubernetes manages deployments, services, HPA, RBAC, secrets, and rolling updates
Jenkins and GitHub Actions automate CI/CD
```

## Features

- Professional React dashboard UI
- Login/Register using JWT authentication
- Password hashing using bcrypt
- Product CRUD APIs, search, filtering, and inventory reservation
- Cart and order creation
- Order history and admin order status APIs
- Notification service with RabbitMQ event consumption
- REST APIs for all backend services
- Dockerfile for each microservice and frontend
- Docker Compose for local development
- Kubernetes manifests for production-style deployment
- ConfigMaps, Secrets, RBAC, HPA, Ingress, NetworkPolicy
- Rolling updates and rollback commands
- Canary deployment manifest
- Prometheus metrics endpoints
- Grafana setup guide
- Jenkins Declarative Pipeline
- GitHub Actions CI/CD for development, staging, and production
- Render deployment blueprint

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS, Axios, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| Messaging | RabbitMQ |
| Containerization | Docker, Docker Compose |
| Orchestration | Kubernetes |
| CI/CD | Jenkins, GitHub Actions |
| Monitoring | Prometheus, Grafana |
| Logging | Winston JSON logs |

## Folder Structure

```text
cloud-native-microservices-devops-project/
├── .github/workflows/
│   ├── dev-ci.yml
│   ├── dev-cd.yml
│   ├── staging-ci.yml
│   ├── staging-cd.yml
│   ├── production-ci.yml
│   └── production-cd.yml
├── Jenkinsfile
├── docker-compose.yml
├── render.yaml
├── README.md
├── .gitignore
├── .dockerignore
├── monitoring/
│   ├── prometheus.yml
│   └── grafana/
├── k8s/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml
│   ├── ingress.yaml
│   ├── rbac.yaml
│   ├── hpa.yaml
│   ├── network-policy.yaml
│   ├── mongodb-rabbitmq.yaml
│   ├── canary-deployment.yaml
│   ├── frontend-deployment.yaml
│   ├── user-service-deployment.yaml
│   ├── product-service-deployment.yaml
│   ├── order-service-deployment.yaml
│   └── notification-service-deployment.yaml
└── src/
    ├── frontend/
    ├── user-service/
    ├── product-service/
    ├── order-service/
    └── notification-service/
```

## Local Setup with Docker Compose

```bash
git clone https://github.com/fa23-bcs-120/cloud-native-microservices-devops-project.git
cd cloud-native-microservices-devops-project
docker compose up --build
```

Open these URLs:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| User Service | http://localhost:4001/health |
| Product Service | http://localhost:4002/health |
| Order Service | http://localhost:4003/health |
| Notification Service | http://localhost:4004/health |
| RabbitMQ UI | http://localhost:15672 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |

RabbitMQ login: `guest / guest`  
Grafana login: `admin / admin`

## Useful Docker Commands

```bash
docker compose build
docker compose up -d
docker compose logs -f
docker compose ps
docker compose down
docker compose down -v
```

Semantic image versioning:

```bash
docker build -t ghcr.io/fa23-bcs-120/ecommerce-user-service:v1.0.0 src/user-service
docker tag ghcr.io/fa23-bcs-120/ecommerce-user-service:v1.0.0 ghcr.io/fa23-bcs-120/ecommerce-user-service:v1.0.1
docker push ghcr.io/fa23-bcs-120/ecommerce-user-service:v1.0.1
```

## Kubernetes Deployment

Start Minikube:

```bash
minikube start
minikube addons enable ingress
minikube addons enable metrics-server
```

Apply manifests:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/rbac.yaml
kubectl apply -f k8s/mongodb-rabbitmq.yaml
kubectl apply -f k8s/network-policy.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/user-service-deployment.yaml
kubectl apply -f k8s/product-service-deployment.yaml
kubectl apply -f k8s/order-service-deployment.yaml
kubectl apply -f k8s/notification-service-deployment.yaml
kubectl apply -f k8s/hpa.yaml
kubectl apply -f k8s/ingress.yaml
```

Verify:

```bash
kubectl get ns
kubectl get pods -n ecommerce
kubectl get svc -n ecommerce
kubectl get hpa -n ecommerce
kubectl rollout status deployment/frontend -n ecommerce
```

Access locally:

```bash
kubectl port-forward svc/frontend-service 8080:80 -n ecommerce
```

Open `http://localhost:8080`.

Rollback:

```bash
kubectl rollout history deployment/frontend -n ecommerce
kubectl rollout undo deployment/frontend -n ecommerce
```

Canary/blue-green promotion:

```bash
kubectl apply -f k8s/canary-deployment.yaml
kubectl get pods -n ecommerce -l app=frontend
kubectl patch service frontend-service -n ecommerce -p '{"spec":{"selector":{"app":"frontend","version":"green"}}}'
```

## Jenkins Setup

Install Jenkins plugins:

- Pipeline
- Git
- Docker Pipeline
- Kubernetes CLI
- Credentials Binding
- Email Extension

Add Jenkins credentials:

| Credential ID | Type | Purpose |
|---|---|---|
| github-container-registry | Username/password | Push Docker images to GHCR |
| kubeconfig | Secret file | Kubernetes deployment access |

Create a Jenkins Pipeline job using `Jenkinsfile`. Run with:

```text
DEPLOY_ENV=development
VERSION=v1.0.0
```

Pipeline stages:

1. Checkout
2. Install Dependencies
3. Lint
4. Unit Test
5. Build
6. Docker Build
7. Docker Tagging
8. Docker Push
9. Kubernetes Deployment
10. Health Verification
11. Rollback on Failure
12. Email Notification

## GitHub Actions Setup

Create GitHub environments:

- development
- staging
- production

Add environment secret:

```text
KUBE_CONFIG = base64 encoded kubeconfig
```

Generate it:

```bash
cat ~/.kube/config | base64 -w 0
```

Branch workflow:

| Branch | Environment | Workflow |
|---|---|---|
| feature/* | development validation | dev-ci.yml |
| develop | development | dev-ci.yml, dev-cd.yml |
| release/* | staging | staging-ci.yml, staging-cd.yml |
| main | production | production-ci.yml, production-cd.yml |

Git Flow commands:

```bash
git checkout -b develop
git checkout -b feature/product-api
# commit changes
git checkout develop
git merge feature/product-api
git checkout -b release/v1.0.0
git checkout main
git merge release/v1.0.0
git tag v1.0.0
git push origin main develop --tags
```

## Environment Variables

### User Service

```text
PORT=4001
MONGO_URI=mongodb://mongodb:27017/ecommerce_users
JWT_SECRET=strong-secret
CORS_ORIGIN=http://localhost:3000
```

### Product Service

```text
PORT=4002
MONGO_URI=mongodb://mongodb:27017/ecommerce_products
JWT_SECRET=strong-secret
CORS_ORIGIN=http://localhost:3000
```

### Order Service

```text
PORT=4003
MONGO_URI=mongodb://mongodb:27017/ecommerce_orders
JWT_SECRET=strong-secret
PRODUCT_SERVICE_URL=http://product-service:4002
RABBITMQ_URL=amqp://rabbitmq:5672
```

### Notification Service

```text
PORT=4004
RABBITMQ_URL=amqp://rabbitmq:5672
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=user@example.com
SMTP_PASS=password
NOTIFICATION_FROM=noreply@example.com
```

## API Requests

Register admin:

```bash
curl -X POST http://localhost:4001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@example.com","password":"password123","role":"admin"}'
```

Login:

```bash
curl -X POST http://localhost:4001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

Create product:

```bash
TOKEN="paste-jwt-token-here"

curl -X POST http://localhost:4002/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Cloud Laptop Pro","description":"Powerful laptop","category":"Electronics","price":1299,"stock":20,"sku":"LAP-001"}'
```

List products:

```bash
curl http://localhost:4002/api/products
curl "http://localhost:4002/api/products?q=cloud"
```

Create order:

```bash
curl -X POST http://localhost:4003/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"items":[{"productId":"PRODUCT_ID_HERE","quantity":1}],"shippingAddress":"COMSATS Lahore"}'
```

Order history:

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:4003/api/orders/mine
```

Send notification:

```bash
curl -X POST http://localhost:4004/api/notifications/email \
  -H "Content-Type: application/json" \
  -d '{"to":"student@example.com","subject":"Order Confirmed","message":"Your order is confirmed."}'
```

## Deployment Verification Steps

```bash
kubectl get pods -n ecommerce
kubectl get svc -n ecommerce
kubectl describe deployment user-service -n ecommerce
kubectl logs deployment/user-service -n ecommerce
kubectl port-forward svc/user-service 4001:4001 -n ecommerce
curl http://localhost:4001/health
```

## Monitoring Explanation

Each backend service exposes `/metrics` using `prom-client`. Prometheus scrapes those endpoints. Grafana connects to Prometheus as a data source and visualizes request latency, request count, CPU, and memory metrics.

## Security Explanation

- JWT protects private APIs.
- bcrypt hashes user passwords.
- Kubernetes Secrets store sensitive values.
- ConfigMaps store non-sensitive configuration.
- RBAC limits Kubernetes deployment permissions.
- Docker images run as non-root users for Node services.
- GitHub Environments isolate development, staging, and production secrets.

## Render.com Deployment

This repository includes `render.yaml`.

Steps:

1. Push repository to public GitHub.
2. Create MongoDB Atlas databases.
3. Create RabbitMQ provider such as CloudAMQP.
4. Open Render and create a Blueprint from this repository.
5. Add required environment variables for every service.
6. Deploy services.

Example Render variables:

```text
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/ecommerce_users
JWT_SECRET=very-strong-production-secret
PRODUCT_SERVICE_URL=https://cloudshop-product-service.onrender.com
RABBITMQ_URL=amqps://user:password@rabbit-provider/vhost
```

## Screenshots Section

Add screenshots before university submission:

```text
screenshots/
├── 01-homepage.png
├── 02-login.png
├── 03-products.png
├── 04-cart.png
├── 05-docker-compose.png
├── 06-kubernetes-pods.png
├── 07-jenkins-pipeline.png
├── 08-github-actions.png
├── 09-prometheus.png
└── 10-grafana.png
```

## Troubleshooting

### Port already in use

```bash
docker ps
docker stop CONTAINER_ID
```

### Kubernetes ImagePullBackOff

```bash
kubectl describe pod POD_NAME -n ecommerce
kubectl get events -n ecommerce --sort-by=.metadata.creationTimestamp
```

Fix image name or push image to GHCR.

### HPA shows unknown CPU

```bash
minikube addons enable metrics-server
kubectl top pods -n ecommerce
```

### MongoDB connection error

```bash
kubectl get svc -n ecommerce
kubectl logs deployment/user-service -n ecommerce
```

### Jenkins Docker permission error

```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

## Future Improvements

- API Gateway using Kong or NGINX
- Helm charts
- Argo CD GitOps
- Redis cache
- Payment service
- Jaeger distributed tracing
- SonarQube quality gate

## Learning Outcomes

You can explain Docker, Kubernetes, CI/CD, Git Flow, microservices, monitoring, logging, autoscaling, RBAC, ConfigMaps, Secrets, rolling updates, rollback, and canary deployment.

## Viva Questions and Answers

**Q: Why microservices?**  
A: Each business domain is independent, so services can be developed, deployed, scaled, and monitored separately.

**Q: Why Docker?**  
A: Docker packages code, runtime, and dependencies into portable containers.

**Q: Why Kubernetes?**  
A: Kubernetes manages containers, scaling, service discovery, rolling updates, and self-healing.

**Q: What is HPA?**  
A: Horizontal Pod Autoscaler changes replica count automatically based on CPU or memory usage.

**Q: What is rolling update?**  
A: Kubernetes gradually replaces old pods with new pods without downtime.

**Q: What is rollback?**  
A: Rollback returns a deployment to a previous stable revision.

**Q: What is RBAC?**  
A: Role-Based Access Control limits who can perform actions in Kubernetes.

**Q: What is ConfigMap?**  
A: It stores non-sensitive configuration like URLs and environment names.

**Q: What is Secret?**  
A: It stores sensitive values like JWT secrets and database URLs.

**Q: How does Order Service communicate with Product Service?**  
A: It calls Product Service REST APIs to fetch product data and reserve stock.

**Q: Why RabbitMQ?**  
A: RabbitMQ supports asynchronous event-based communication between services.

**Q: What does Prometheus do?**  
A: It collects metrics from service `/metrics` endpoints.

**Q: What does Grafana do?**  
A: It visualizes Prometheus metrics in dashboards.

## Team Workflow Explanation

- `feature/*` is used for new work.
- `develop` is used for integrated development.
- `release/*` is used for staging and testing.
- `main` is used for production-ready code.
- Pull requests trigger CI.
- CD workflows deploy images and apply Kubernetes manifests.

## Final Evaluation Checklist

- [x] Microservices architecture
- [x] Docker for all services
- [x] Kubernetes orchestration
- [x] Jenkins Declarative Pipeline
- [x] GitHub Actions workflows
- [x] Git Flow branching strategy
- [x] Development, staging, production environments
- [x] ConfigMaps and Secrets
- [x] RBAC
- [x] Semantic image versioning
- [x] Rolling updates
- [x] HPA autoscaling
- [x] Prometheus and Grafana
- [x] Centralized structured logging
- [x] Health checks and probes
- [x] Rollback support
- [x] Canary deployment
- [x] Render.com setup
- [x] Professional README
