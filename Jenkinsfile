pipeline {
 agent any
 stages {
  stage('Code') { steps { checkout scm } }
  stage('Build') { steps { sh 'python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt' } }
  stage('UT') { steps { sh '.venv/bin/python -m pytest tests/unit' } }
  stage('IT') { steps { sh '.venv/bin/python -m pytest tests/integration' } }
  stage('AI Assistant Test') { steps { withCredentials([string(credentialsId: 'groq-api-key', variable: 'GROQ_API_KEY')]) { sh '.venv/bin/python -m scripts.ai_check' } } }
  stage('AI Validation') { steps { sh 'test -s reports/ai-response.txt'; archiveArtifacts artifacts: 'reports/ai-response.txt' } }
  stage('Docker Build') { steps { sh 'docker compose build' } }
 }
}
