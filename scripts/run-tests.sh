#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "==> Waiting for backend container to be healthy..."
RETRIES=30
until docker compose -f "$PROJECT_ROOT/docker-compose.yml" exec -T backend curl -sf http://localhost:3000/api/v1/tasks > /dev/null 2>&1; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    echo "ERROR: Backend did not become ready in time"
    docker compose -f "$PROJECT_ROOT/docker-compose.yml" logs backend
    exit 1
  fi
  echo "    Waiting... ($RETRIES retries left)"
  sleep 2
done
echo "==> Backend is healthy"

echo ""
echo "========================================="
echo "  Running Backend Tests (RSpec)"
echo "========================================="
docker compose -f "$PROJECT_ROOT/docker-compose.yml" exec -T backend bash -c \
  "RAILS_ENV=test bundle exec rails db:create db:migrate 2>/dev/null; bundle exec rspec $*"
BACKEND_EXIT=$?

echo ""
echo "========================================="
echo "  Running Frontend Tests (Jest)"
echo "========================================="
docker compose -f "$PROJECT_ROOT/docker-compose.yml" exec -T frontend npx jest "$@"
FRONTEND_EXIT=$?

echo ""
echo "========================================="
echo "  Results"
echo "========================================="
if [ "$BACKEND_EXIT" -eq 0 ] && [ "$FRONTEND_EXIT" -eq 0 ]; then
  echo "All tests passed."
  exit 0
else
  [ "$BACKEND_EXIT" -ne 0 ] && echo "Backend tests FAILED (exit $BACKEND_EXIT)"
  [ "$FRONTEND_EXIT" -ne 0 ] && echo "Frontend tests FAILED (exit $FRONTEND_EXIT)"
  exit 1
fi
