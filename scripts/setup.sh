#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

step() { echo -e "\n${BLUE}==>${NC} $1"; }
success() { echo -e "${GREEN}    ✓${NC} $1"; }
warn() { echo -e "${YELLOW}    ⚠${NC} $1"; }
fail() { echo -e "${RED}    ✗${NC} $1"; exit 1; }

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Daily Activity Tracker — Project Setup${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# ──────────────────────────────────────────────
# 1. Check prerequisites
# ──────────────────────────────────────────────
step "Checking prerequisites..."

if ! command -v docker &>/dev/null; then
  fail "Docker is not installed. Install Docker v24+ from https://docs.docker.com/get-docker/"
fi
DOCKER_VERSION=$(docker --version | grep -oE '[0-9]+\.[0-9]+' | head -1)
success "Docker $DOCKER_VERSION"

if ! docker compose version &>/dev/null; then
  fail "Docker Compose is not available. Install Docker Compose v2+ from https://docs.docker.com/compose/install/"
fi
COMPOSE_VERSION=$(docker compose version --short 2>/dev/null || echo "unknown")
success "Docker Compose $COMPOSE_VERSION"

if ! command -v node &>/dev/null; then
  fail "Node.js is not installed. Install Node.js 20+ from https://nodejs.org/"
fi
NODE_VERSION=$(node --version)
success "Node.js $NODE_VERSION"

if ! command -v npm &>/dev/null; then
  fail "npm is not installed. It should come with Node.js."
fi
success "npm $(npm --version)"

if ! command -v git &>/dev/null; then
  fail "Git is not installed. Install Git from https://git-scm.com/"
fi
success "Git $(git --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"

# ──────────────────────────────────────────────
# 2. Install frontend dependencies
# ──────────────────────────────────────────────
step "Installing frontend dependencies..."
cd "$PROJECT_ROOT/frontend"
npm ci
success "Frontend dependencies installed"

# ──────────────────────────────────────────────
# 3. Install Playwright browser
# ──────────────────────────────────────────────
step "Installing Playwright browser (Chromium)..."
npx playwright install chromium --with-deps
success "Playwright Chromium installed"

# ──────────────────────────────────────────────
# 4. Build and start Docker Compose stack
# ──────────────────────────────────────────────
step "Building and starting Docker Compose stack..."
cd "$PROJECT_ROOT"
docker compose up -d --build
success "Docker Compose stack started"

# ──────────────────────────────────────────────
# 5. Wait for services to be ready
# ──────────────────────────────────────────────
step "Waiting for PostgreSQL to be healthy..."
RETRIES=30
until docker compose exec -T db pg_isready -U todo_user -d todo_development &>/dev/null; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    fail "PostgreSQL did not become healthy. Run 'docker compose logs db' for details."
  fi
  sleep 2
done
success "PostgreSQL is healthy"

step "Waiting for backend to be ready..."
RETRIES=30
until curl -sf http://localhost:3000/api/v1/tasks &>/dev/null; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    fail "Backend did not become ready. Run 'docker compose logs backend' for details."
  fi
  sleep 2
done
success "Backend is ready at http://localhost:3000"

step "Waiting for frontend to be ready..."
RETRIES=30
until curl -sf http://localhost:5173 &>/dev/null; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    fail "Frontend did not become ready. Run 'docker compose logs frontend' for details."
  fi
  sleep 2
done
success "Frontend is ready at http://localhost:5173"

# ──────────────────────────────────────────────
# 6. Set up database
# ──────────────────────────────────────────────
step "Setting up database (create + migrate)..."
docker compose exec -T backend bundle exec rails db:create 2>/dev/null || true
docker compose exec -T backend bundle exec rails db:migrate
success "Database is set up"

# ──────────────────────────────────────────────
# 7. Run backend tests
# ──────────────────────────────────────────────
step "Running backend tests (RSpec)..."
if docker compose exec -T -e RAILS_ENV=test backend bundle exec rails db:create 2>/dev/null; then
  true
fi
docker compose exec -T -e RAILS_ENV=test backend bundle exec rails db:migrate 2>/dev/null || true
docker compose exec -T -e RAILS_ENV=test backend bundle exec rspec --format progress
success "Backend tests passed"

# ──────────────────────────────────────────────
# 8. Run frontend unit tests
# ──────────────────────────────────────────────
step "Running frontend unit tests (Jest)..."
cd "$PROJECT_ROOT/frontend"
npm test
success "Frontend unit tests passed"

# ──────────────────────────────────────────────
# 9. Run E2E tests
# ──────────────────────────────────────────────
step "Running E2E tests (Playwright)..."
cd "$PROJECT_ROOT/frontend"
E2E_BASE_URL=http://localhost:5173 \
E2E_API_URL=http://localhost:3000/api/v1 \
npx playwright test
success "E2E tests passed"

# ──────────────────────────────────────────────
# Done
# ──────────────────────────────────────────────
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  Setup complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  Frontend:  http://localhost:5173"
echo "  Backend:   http://localhost:3000/api/v1"
echo ""
echo "  Useful commands:"
echo "    docker compose logs -f                    # View live logs"
echo "    docker compose down                       # Stop all services"
echo "    docker compose down -v                    # Stop and reset data"
echo "    ./scripts/run-e2e.sh                      # Re-run E2E tests"
echo "    cd frontend && npx playwright show-report # View E2E test report"
echo "    cd frontend && npm run test:coverage      # Coverage report"
echo ""
