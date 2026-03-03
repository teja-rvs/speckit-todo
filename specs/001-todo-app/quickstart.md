# Quickstart: Daily Activity Tracker (ToDo App)

**Branch**: `001-todo-app` | **Date**: 2026-03-02

## Prerequisites

- **Docker** (v24+) and **Docker Compose** (v2+)
- **Git**
- **Node.js 20+** (only required for running frontend unit tests and E2E tests locally)

The app itself runs entirely inside containers. Node.js is only needed on the host for local test execution.

## Getting Started

### Quick setup (recommended)

After cloning, run the setup script to install everything, start the stack, and verify all tests pass:

```bash
./scripts/setup.sh
```

### Manual setup

#### 1. Clone and switch to the feature branch

```bash
git clone <repository-url>
cd speckit-todo
git checkout 001-todo-app
```

### 2. Start the full stack

```bash
docker compose up --build
```

This starts three services:

| Service | URL | Description |
|---------|-----|-------------|
| **frontend** | http://localhost:5173 | React SPA (Vite dev server) |
| **backend** | http://localhost:3000 | Rails API |
| **db** | localhost:5432 (internal) | PostgreSQL 16 |

### 3. Set up the database

In a separate terminal (first time only):

```bash
docker compose exec backend rails db:create db:migrate
```

### 4. Verify the stack

```bash
# Backend health check — should return an empty JSON array
curl http://localhost:3000/api/v1/tasks

# Frontend — open in browser
open http://localhost:5173
```

## Common Commands

### Run backend tests

```bash
docker compose exec backend bundle exec rspec
```

### Run frontend tests

```bash
docker compose exec frontend npm test
```

### Run all unit/integration tests

```bash
docker compose exec backend bundle exec rspec && docker compose exec frontend npm test
```

### Run E2E tests (Playwright)

First-time setup (install dependencies and browser binaries):

```bash
cd frontend && npm ci && npx playwright install chromium --with-deps
```

Requires the full stack to be running via `docker compose up`:

```bash
./scripts/run-e2e.sh
```

Or run manually from the frontend directory:

```bash
cd frontend
E2E_BASE_URL=http://localhost:5173 E2E_API_URL=http://localhost:3000/api/v1 npx playwright test
```

View the Playwright HTML report after a test run:

```bash
cd frontend && npx playwright show-report
```

### Run frontend tests with coverage

```bash
cd frontend && npm run test:coverage
```

### Access Rails console

```bash
docker compose exec backend rails console
```

### Run database migrations

```bash
docker compose exec backend rails db:migrate
```

### Reset database

```bash
docker compose exec backend rails db:reset
```

### Stop all services

```bash
docker compose down
```

### Stop and remove volumes (full reset)

```bash
docker compose down -v
```

## API Quick Reference

Base URL: `http://localhost:3000/api/v1`

```bash
# List tasks
curl http://localhost:3000/api/v1/tasks

# Create task
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{"task": {"title": "Buy groceries"}}'

# Update task (toggle completion)
curl -X PATCH http://localhost:3000/api/v1/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"task": {"completed": true}}'

# Edit task title
curl -X PATCH http://localhost:3000/api/v1/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"task": {"title": "Buy organic groceries"}}'

# Delete task
curl -X DELETE http://localhost:3000/api/v1/tasks/1
```

## Project Structure

```text
speckit-todo/
├── backend/                  # Rails API-only application
│   ├── app/
│   │   ├── controllers/api/v1/  # API controllers
│   │   ├── models/              # ActiveRecord models
│   │   └── serializers/         # JSON serializers
│   ├── db/migrate/              # Database migrations
│   ├── spec/                    # RSpec tests (with SimpleCov coverage)
│   ├── Dockerfile
│   └── Gemfile
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── services/            # API service layer
│   │   └── types/               # TypeScript interfaces
│   ├── tests/                   # Jest + RTL tests
│   ├── e2e/                     # Playwright E2E tests
│   ├── Dockerfile
│   └── package.json
├── scripts/
│   ├── setup.sh              # Full project setup
│   └── run-e2e.sh            # E2E test runner
├── .github/workflows/
│   └── ci.yml                # GitHub Actions CI pipeline
├── docker-compose.yml        # Orchestration
└── specs/                    # Speckit artifacts
    └── 001-todo-app/
        ├── spec.md           # Feature specification
        ├── plan.md           # Implementation plan
        ├── tasks.md          # Task breakdown
        ├── research.md       # Technology decisions
        ├── data-model.md     # Database schema
        ├── quickstart.md     # This file
        ├── contracts/
        │   └── api.md        # REST API contract
        └── checklists/
            └── requirements.md  # Spec quality checklist
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Database connection refused | Ensure db service is healthy: `docker compose ps` |
| Port 3000 already in use | Stop conflicting service or change port in `docker-compose.yml` |
| Port 5173 already in use | Stop conflicting service or change port in `docker-compose.yml` |
| Migration pending | Run `docker compose exec backend rails db:migrate` |
| Frontend can't reach API | Check CORS config in `backend/config/initializers/cors.rb` |
