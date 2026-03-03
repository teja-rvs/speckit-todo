# Daily Activity Tracker (ToDo App)

A web-based ToDo application for tracking daily activities. Built with a React SPA frontend communicating with a Ruby on Rails API-only backend, persisting data in PostgreSQL, all orchestrated via Docker Compose.

## Prerequisites

- **Docker** (v24+) and **Docker Compose** (v2+)
- **Git**
- **Node.js 20+** (only required for running frontend unit tests and E2E tests locally)

The app itself runs entirely inside containers. Node.js is only needed on the host for local test execution.

## Getting Started

### Quick setup (recommended)

Run the setup script to install dependencies, start the stack, set up the database, and verify everything works:

```bash
./scripts/setup.sh
```

This will check prerequisites, install frontend + Playwright dependencies, build and start Docker containers, run migrations, and execute all tests (backend, frontend, E2E).

### Manual setup

#### 1. Start the full stack

```bash
docker compose up --build
```

This starts three services:

| Service      | URL                    | Description           |
| ------------ | ---------------------- | --------------------- |
| **frontend** | http://localhost:5173  | React SPA (Vite dev)  |
| **backend**  | http://localhost:3000  | Rails API             |
| **db**       | localhost:5432         | PostgreSQL 16         |

### 2. Set up the database

In a separate terminal (first time only):

```bash
docker compose exec backend bundle exec rails db:create db:migrate
```

### 3. Verify the stack

```bash
# Backend health check — should return an empty JSON array
curl http://localhost:3000/api/v1/tasks

# Frontend — open in browser
open http://localhost:5173
```

## Running Tests

### Backend (RSpec)

```bash
docker compose exec -e RAILS_ENV=test backend bundle exec rspec
```

### Frontend (Jest + React Testing Library)

```bash
cd frontend && npm test
```

### All unit/integration tests

```bash
docker compose exec -e RAILS_ENV=test backend bundle exec rspec && cd frontend && npm test
```

### E2E Tests (Playwright)

First-time setup (install dependencies and browser binaries):

```bash
cd frontend && npm ci && npx playwright install chromium --with-deps
```

Run E2E tests (requires the full Docker stack to be running):

```bash
./scripts/run-e2e.sh
```

View the Playwright HTML report after a test run:

```bash
cd frontend && npx playwright show-report
```

### Test Coverage

Frontend (Jest with 80% threshold):

```bash
cd frontend && npm run test:coverage
```

Backend (SimpleCov with 80% threshold, runs automatically with RSpec):

```bash
docker compose exec -e RAILS_ENV=test backend bundle exec rspec
# Coverage report generated at backend/coverage/index.html
```

## CI/CD

GitHub Actions runs on every push to `main`/`001-todo-app` and on PRs to `main`. The pipeline enforces a fail-fast strategy: linting runs first, then tests, then security scanning.

| Stage | What it runs | Blocks merge |
|-------|-------------|--------------|
| **Linting** | RuboCop (backend), ESLint (frontend) | Yes |
| **Backend Tests** | RSpec + SimpleCov (80% min coverage) against PostgreSQL 16; includes model + request specs | Yes |
| **Frontend Tests** | Jest + coverage (80% min); includes accessibility checks via jest-axe | Yes |
| **E2E Tests** | Playwright against full Docker Compose stack; includes axe-core accessibility audits | Yes |
| **Security Scan** | bundler-audit (backend), npm audit (frontend); blocks on critical/high findings | Yes |

Pipeline config: `.github/workflows/ci.yml`

## API Reference

Base URL: `http://localhost:3000/api/v1`

| Method   | Endpoint             | Description    | Success | Error Codes |
| -------- | -------------------- | -------------- | ------- | ----------- |
| `GET`    | `/api/v1/tasks`      | List all tasks | `200`   | —           |
| `POST`   | `/api/v1/tasks`      | Create a task  | `201`   | `422`       |
| `GET`    | `/api/v1/tasks/:id`  | Show a task    | `200`   | `404`       |
| `PATCH`  | `/api/v1/tasks/:id`  | Update a task  | `200`   | `404`, `422`|
| `DELETE` | `/api/v1/tasks/:id`  | Delete a task  | `204`   | `404`       |

## Tech Stack

- **Backend**: Ruby 3.3, Rails 7.1 (API-only), PostgreSQL 16
- **Frontend**: React 18, TypeScript 5.x, Vite 5
- **Testing**: RSpec + FactoryBot (backend), Jest + React Testing Library + jest-axe (frontend), Playwright (E2E)
- **Coverage**: SimpleCov (backend), Jest --coverage (frontend), 80% minimum threshold
- **CI/CD**: GitHub Actions (lint, test, E2E)
- **Infrastructure**: Docker Compose

## Project Structure

```
speckit-todo/
├── backend/                  # Rails API-only application
│   ├── app/
│   │   ├── controllers/api/v1/  # API controllers
│   │   ├── models/              # ActiveRecord models
│   │   └── serializers/         # JSON serializers
│   ├── db/migrate/              # Database migrations
│   ├── spec/                    # RSpec tests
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
├── scripts/                     # Utility scripts
│   ├── setup.sh                 # Full project setup
│   └── run-e2e.sh               # E2E test runner
├── .github/workflows/
│   └── ci.yml                   # GitHub Actions CI pipeline
├── docker-compose.yml        # Orchestration
└── specs/                    # Specification artifacts
```
