pipeline {
  agent any
  options { timestamps(); buildDiscarder(logRotator(numToKeepStr: '10')) }
  parameters {
    choice(name: 'DEPLOY_ENV', choices: ['development', 'staging', 'production'], description: 'Target environment')
    string(name: 'VERSION', defaultValue: 'v1.0.0', description: 'Semantic Docker image version')
  }
  environment {
    REGISTRY = 'ghcr.io/fa23-bcs-120'
    KUBE_NAMESPACE = 'ecommerce'
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install Dependencies') { steps { sh 'for d in src/*; do (cd $d && npm install); done' } }
    stage('Lint') { steps { sh 'for d in src/*; do (cd $d && npm run lint); done' } }
    stage('Unit Test') { steps { sh 'for d in src/*; do (cd $d && npm test); done' } }
    stage('Build') { steps { sh 'cd src/frontend && npm run build' } }
    stage('Docker Build') {
      steps {
        sh '''
          docker build -t $REGISTRY/ecommerce-frontend:$VERSION src/frontend
          docker build -t $REGISTRY/ecommerce-user-service:$VERSION src/user-service
          docker build -t $REGISTRY/ecommerce-product-service:$VERSION src/product-service
          docker build -t $REGISTRY/ecommerce-order-service:$VERSION src/order-service
          docker build -t $REGISTRY/ecommerce-notification-service:$VERSION src/notification-service
        '''
      }
    }
    stage('Docker Push') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'github-container-registry', usernameVariable: 'GHCR_USER', passwordVariable: 'GHCR_TOKEN')]) {
          sh '''
            echo $GHCR_TOKEN | docker login ghcr.io -u $GHCR_USER --password-stdin
            docker push $REGISTRY/ecommerce-frontend:$VERSION
            docker push $REGISTRY/ecommerce-user-service:$VERSION
            docker push $REGISTRY/ecommerce-product-service:$VERSION
            docker push $REGISTRY/ecommerce-order-service:$VERSION
            docker push $REGISTRY/ecommerce-notification-service:$VERSION
          '''
        }
      }
    }
    stage('Kubernetes Deployment') {
      steps {
        withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')]) {
          sh '''
            kubectl apply -f k8s/namespace.yaml
            kubectl apply -f k8s/configmap.yaml -f k8s/secrets.yaml -f k8s/rbac.yaml -f k8s/mongodb-rabbitmq.yaml -f k8s/network-policy.yaml
            kubectl apply -f k8s/frontend-deployment.yaml -f k8s/user-deployment.yaml -f k8s/product-deployment.yaml -f k8s/order-deployment.yaml -f k8s/notification-deployment.yaml -f k8s/hpa.yaml -f k8s/ingress.yaml
            kubectl -n ecommerce set image deployment/frontend frontend=$REGISTRY/ecommerce-frontend:$VERSION
            kubectl -n ecommerce set image deployment/user-service user-service=$REGISTRY/ecommerce-user-service:$VERSION
            kubectl -n ecommerce set image deployment/product-service product-service=$REGISTRY/ecommerce-product-service:$VERSION
            kubectl -n ecommerce set image deployment/order-service order-service=$REGISTRY/ecommerce-order-service:$VERSION
            kubectl -n ecommerce set image deployment/notification-service notification-service=$REGISTRY/ecommerce-notification-service:$VERSION
          '''
        }
      }
    }
    stage('Health Verification') { steps { sh 'kubectl -n ecommerce rollout status deployment/frontend && kubectl -n ecommerce get pods' } }
  }
  post {
    failure {
      sh '''
        kubectl -n ecommerce rollout undo deployment/frontend || true
        kubectl -n ecommerce rollout undo deployment/user-service || true
        kubectl -n ecommerce rollout undo deployment/product-service || true
        kubectl -n ecommerce rollout undo deployment/order-service || true
        kubectl -n ecommerce rollout undo deployment/notification-service || true
      '''
      mail to: 'devops-team@example.com', subject: "FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}", body: 'Pipeline failed. Rollback attempted.'
    }
    success { mail to: 'devops-team@example.com', subject: "SUCCESS: ${env.JOB_NAME} #${env.BUILD_NUMBER}", body: 'Deployment completed successfully.' }
  }
}
