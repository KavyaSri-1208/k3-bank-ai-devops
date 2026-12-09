pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    stages {

        stage('Code') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/KavyaSri-1208/k3-bank-ai-devops.git'
            }
        }

        stage('Build') {
            steps {
                sh '''
                    python3.11 --version
                    python3.11 -m pip --version

                    rm -rf .venv
                    python3.11 -m venv .venv

                    .venv/bin/pip install --upgrade pip
                    .venv/bin/pip install -r requirements.txt

                    echo "Build completed successfully"
                '''
            }
        }

        stage('CQA') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarScanner') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner
                        """
                    }
                }
            }
        }

        stage('UT') {
            tools {
                jdk 'JDK17'
            }

            steps {
                sh '''
                    echo "Starting Unit Tests"

                    .venv/bin/python --version
                    java -version

                    export PYSPARK_PYTHON="$WORKSPACE/.venv/bin/python"
                    export PYSPARK_DRIVER_PYTHON="$WORKSPACE/.venv/bin/python"

                    rm -f test-results.xml

                    .venv/bin/python -m pytest \
                        tests/unit/ \
                        --junitxml=test-results.xml \
                        -v

                    echo "Unit Testing Completed"
                '''
            }

            post {
                always {
                    junit allowEmptyResults: true,
                          testResults: 'test-results.xml'
                }
            }
        }

        stage('IT') {
            tools {
                jdk 'JDK17'
            }

            steps {
                sh '''
                    echo "Starting Integration Tests"

                    java -version

                    export PYSPARK_PYTHON="$WORKSPACE/.venv/bin/python"
                    export PYSPARK_DRIVER_PYTHON="$WORKSPACE/.venv/bin/python"

                    rm -f integration-results.xml

                    .venv/bin/python -m pytest \
                        tests/integration/ \
                        --junitxml=integration-results.xml \
                        -v

                    echo "Integration Testing Completed"
                '''
            }

            post {
                always {
                    junit allowEmptyResults: true,
                          testResults: 'integration-results.xml'
                }
            }
        }

        stage('AI Assistant Test') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'groq-api-key',
                        variable: 'GROQ_API_KEY'
                    )
                ]) {
                    sh '''
                        export GROQ_MODEL="openai/gpt-oss-20b"

                        echo "Starting Groq AI Assistant Test"

                        mkdir -p reports
                        rm -f reports/ai-response.txt

                        .venv/bin/python - <<'PY'
from genai.agent import ask
from pathlib import Path

response = ask(
    "Give exactly three numbered checks for migrating Python banking ETL to PySpark."
)

print("Groq AI Assistant Response:")
print(response)

Path("reports/ai-response.txt").write_text(
    response, encoding="utf-8"
)

print("AI Response Saved Successfully")
PY
                    '''
                }
            }

            post {
                success {
                    archiveArtifacts artifacts: 'reports/ai-response.txt',
                                     fingerprint: true
                }
            }
        }

        stage('AI Validation') {
            steps {
                sh '''
                    echo "Starting AI Validation"

                    .venv/bin/python - <<'PY'
from pathlib import Path
import re

path = Path("reports/ai-response.txt")

assert path.is_file(), "AI response file missing"

response = path.read_text(encoding="utf-8").strip()

assert response, "AI response is empty"

checks = re.findall(
    r"^\\s*(?:\\*\\*)?(\\d+)[.)]",
    response,
    re.MULTILINE
)

assert checks == ["1", "2", "3"], "Invalid response format"

print("AI Response File: PASS")
print("AI Response Content: PASS")
print("Three Numbered Checks: PASS")
print("AI Validation Completed Successfully")
PY
                '''
            }
        }

        stage('Docker Cleanup') {
            steps {
                sh '''
                    echo "Checking Docker disk usage"

                    docker system df

                    echo "Removing dangling images"

                    docker image prune -f

                    docker images
                '''
            }
        }

        stage('Images') {
            steps {
                sh 'docker build -t k3-api:latest ./backend'
                sh 'docker build -t k3-frontend:latest ./frontend'
                sh 'docker build -t k3-genai:latest ./genai'
                sh 'docker pull postgres:16-alpine'
                sh 'docker images'
            }
        }

        stage('Registry') {
            steps {
                script {
                    withDockerRegistry(credentialsId: 'dockerhub') {

                        sh 'docker tag k3-api:latest kavyasri1208/k3-bank:api'
                        sh 'docker tag k3-frontend:latest kavyasri1208/k3-bank:frontend'
                        sh 'docker tag k3-genai:latest kavyasri1208/k3-bank:genai'

                        sh 'docker push kavyasri1208/k3-bank:api'
                        sh 'docker push kavyasri1208/k3-bank:frontend'
                        sh 'docker push kavyasri1208/k3-bank:genai'
                    }
                }
            }
        }

        stage('DB Migration') {
            steps {
                sh '''
                    echo "Starting Database Migration"

                    DB_CONTAINER=$(docker ps \
                        --filter label=com.docker.swarm.service.name=k3_db \
                        --format "{{.ID}}" | head -n 1)

                    if [ -z "$DB_CONTAINER" ]; then
                        echo "Database container not found"
                        exit 1
                    fi

                    mkdir -p "$HOME/k3-db-backups"
                    chmod 700 "$HOME/k3-db-backups"

                    umask 077

                    BACKUP="$HOME/k3-db-backups/bank-${BUILD_NUMBER}.sql"

                    echo "Creating Database Backup"

                    docker exec "$DB_CONTAINER" \
                        pg_dump -U bank -d bank > "$BACKUP"

                    test -s "$BACKUP"

                    echo "Applying Database Migrations"

                    for migration in database/migrations/*.sql
                    do
                        echo "Applying $migration"

                        docker exec -i "$DB_CONTAINER" \
                            psql -U bank -d bank \
                            -v ON_ERROR_STOP=1 < "$migration"
                    done

                    echo "Database Migration Completed"
                '''
            }
        }

        stage('Deploy') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'postgres-password',
                        variable: 'POSTGRES_PASSWORD'
                    ),
                    string(
                        credentialsId: 'groq-api-key',
                        variable: 'GROQ_API_KEY'
                    ),
                    string(
                        credentialsId: 'jwt-secret-key',
                        variable: 'JWT_SECRET_KEY'
                    )
                ]) {
                    sh '''
                        set +x

                        echo "Deploying K3 Bank Application"

                        docker stack deploy \
                            --compose-file=docker-stack.yml \
                            --resolve-image always \
                            k3

                        docker stack services k3

                        echo "Deployment Submitted"
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                sh '''
                    echo "Waiting for Docker Swarm Services"

                    for attempt in $(seq 1 30)
                    do
                        docker stack services k3

                        READY=$(docker stack services k3 \
                            --format "{{.Replicas}}" \
                            | grep -c "^1/1$" || true)

                        if [ "$READY" -eq 4 ] && \
                           curl --max-time 5 -fsS http://127.0.0.1:8001/health && \
                           curl --max-time 5 -fsS http://127.0.0.1:8503/api/health && \
                           curl --max-time 5 -fsS http://127.0.0.1:8502/_stcore/health
                        then
                            echo "Deployment Verification: PASS"
                            exit 0
                        fi

                        echo "Waiting for services..."
                        sleep 10
                    done

                    echo "Deployment Verification: FAILED"
                    exit 1
                '''
            }
        }
    }
}
