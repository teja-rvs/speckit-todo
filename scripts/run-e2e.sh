#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "==> Starting Docker Compose stack..."
docker compose -f "$PROJECT_ROOT/docker-compose.yml" up -d --build

echo "==> Waiting for services to be healthy..."
RETRIES=60
until docker compose -f "$PROJECT_ROOT/docker-compose.yml" ps backend --format '{{.Health}}' 2>/dev/null | grep -q "healthy"; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    echo "ERROR: Backend did not become healthy in time"
    docker compose -f "$PROJECT_ROOT/docker-compose.yml" logs backend
    exit 1
  fi
  echo "    Waiting for backend... ($RETRIES retries left)"
  sleep 2
done
echo "==> Backend is healthy"

RETRIES=60
until docker compose -f "$PROJECT_ROOT/docker-compose.yml" ps frontend --format '{{.Health}}' 2>/dev/null | grep -q "healthy"; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    echo "ERROR: Frontend did not become healthy in time"
    docker compose -f "$PROJECT_ROOT/docker-compose.yml" logs frontend
    exit 1
  fi
  echo "    Waiting for frontend... ($RETRIES retries left)"
  sleep 2
done
echo "==> Frontend is healthy"

echo "==> Running database migrations..."
docker compose -f "$PROJECT_ROOT/docker-compose.yml" exec -T backend rails db:create db:migrate 2>/dev/null || true

echo "==> Running Playwright E2E tests..."
cd "$PROJECT_ROOT/frontend"

E2E_BASE_URL=http://localhost:5173 \
E2E_API_URL=http://localhost:3000/api/v1 \
npx playwright test "$@"

EXIT_CODE=$?

echo "==> E2E tests finished with exit code $EXIT_CODE"
exit $EXIT_CODE
