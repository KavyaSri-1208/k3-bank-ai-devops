# K3 Bank AI DevOps
Independent synthetic banking demo. No real customer data or production banking use.

## Quick start
Install Docker with Compose. Copy `.env.example` to `.env`, set a URL-safe alphanumeric database password and Groq key. Run `docker compose up -d --build`. Open http://localhost:8501 (bank), http://localhost:8502 (AI), http://localhost:8000/docs (API). All published ports bind to loopback; use SSH forwarding for EC2. If old services occupy ports, stop them only with permission or change ports in `.env` (the dashboard AI link assumes 8502).

## Tests
Python 3.11 and Java 17 required. Install `requirements-dev.txt`, run `python -m pytest`. ETL reconciliation covers the supplied synthetic fixture only.

## Jenkins
Configure secret text `groq-api-key`, Python, Java, Docker Compose and a local `.env` for Compose. Pipeline builds and tests, archives AI output; it does not deploy. To show the Jenkins report, run Compose from the same workspace or securely copy the report to the running project's reports directory. Never commit credentials.

## Scope
Implemented starter: read-only banking dashboard, seeded database, API, live AI, report display, ETL example and initial CI. Login, customer/employee/admin portals, transfers, cards, loans, production security, SonarQube stage, registry push, Kubernetes, Terraform and Grafana are future work, not implemented. Prometheus configuration is a starting point only. No live Groq or Docker build verification performed.
