# Research: Daily Activity Tracker (ToDo App)

**Branch**: `001-todo-app` | **Date**: 2026-03-02

## Research Tasks

All Technical Context fields were resolved from the feature spec clarifications (session 2026-03-02). The following research covers technology best practices and integration patterns.

---

### 1. Rails API-Only Mode — Best Practices

**Decision**: Use Rails 7.1 in API-only mode (`rails new backend --api`)

**Rationale**:
- API-only mode strips middleware not needed for JSON APIs (sessions, cookies, flash, assets), reducing overhead.
- Rails 7.1 ships with improved query logging, async queries, and strict_loading defaults that benefit API development.
- ActiveRecord provides parameterized queries by default, satisfying Constitution Principle X (Relational Data Persistence).
- Rails conventions (MVC, RESTful routing) align with Constitution Principle V (Design Principles).

**Alternatives Considered**:
- **Sinatra**: Lighter-weight, but lacks built-in ORM, migrations, testing scaffolds. Would increase boilerplate for a CRUD app.
- **Grape API**: Good for complex APIs, but overkill for a single-resource CRUD. Adds a dependency without proportional benefit.

---

### 2. React SPA with TypeScript + Vite

**Decision**: Use React 18 with TypeScript, built via Vite

**Rationale**:
- TypeScript provides compile-time type safety for the Task interface and API service layer, reducing runtime errors.
- Vite offers fast cold starts (~300ms) and instant HMR, improving developer experience significantly over CRA/Webpack.
- React 18's concurrent rendering and automatic batching improve UX for rapid interactions (SC-007: feedback within 1 second).
- Component-based architecture maps naturally to the UI decomposition (TaskList, TaskItem, TaskForm, etc.).

**Alternatives Considered**:
- **Next.js**: Adds SSR/SSG capabilities not needed for a single-user SPA. Increases complexity without benefit.
- **Vue.js**: Viable, but spec explicitly calls for React (TC-001).
- **Create React App**: Deprecated upstream; Vite is the recommended scaffolding tool for new React projects.

---

### 3. PostgreSQL Configuration for Docker

**Decision**: PostgreSQL 16 via official Docker image, managed through Docker Compose

**Rationale**:
- PostgreSQL 16 is the latest stable release with improved query performance and logical replication features.
- Docker Compose provides reproducible database setup, satisfying Constitution Principle VIII (CI/CD) for local dev parity.
- Single-user scope means default PostgreSQL configuration is sufficient — no connection pooling (PgBouncer) needed.
- Data volume mount ensures persistence across container restarts.

**Alternatives Considered**:
- **SQLite**: Simpler but doesn't match TC-003 (PostgreSQL required). Also lacks concurrent access for future scaling.
- **MySQL**: Viable RDBMS, but spec explicitly requires PostgreSQL.
- **Managed PostgreSQL (RDS, etc.)**: Unnecessary for local development; Docker provides the right abstraction level.

---

### 4. API Error Handling Pattern

**Decision**: Standard JSON error envelope `{ errors: [{ field, message }] }` with appropriate HTTP status codes

**Rationale**:
- Directly required by FR-016 in the specification.
- Rails `rescue_from` handlers provide a clean pattern for centralizing error responses.
- ActiveRecord validation errors map naturally to the `{ field, message }` structure.
- Consistent error format simplifies frontend error handling — a single utility function can parse all API errors.

**HTTP Status Code Mapping**:
| Scenario | Status Code |
|----------|-------------|
| Validation error (blank title, too long) | 422 Unprocessable Entity |
| Resource not found | 404 Not Found |
| Successful creation | 201 Created |
| Successful update | 200 OK |
| Successful deletion | 200 OK (with confirmation) or 204 No Content |
| Server error | 500 Internal Server Error |

**Alternatives Considered**:
- **JSON:API format**: More structured, but adds complexity for a single-resource API. Overkill for this scope.
- **GraphQL**: Spec mandates REST; GraphQL not appropriate here.

---

### 5. Testing Strategy

**Decision**: RSpec + FactoryBot for Rails; Jest + React Testing Library for frontend

**Rationale**:
- **RSpec**: Idiomatic Rails testing. Request specs cover API contracts. Model specs cover validations and business logic. FactoryBot provides clean test data setup.
- **React Testing Library**: Tests components by user interaction rather than implementation details, aligning with accessibility-first testing (Constitution Principle VI).
- **axe-core integration**: `jest-axe` for automated WCAG 2.1 AA checks in component tests, satisfying Constitution Principle VI requirement for CI-integrated accessibility checks.

**Test Pyramid**:
| Layer | Tool | Scope |
|-------|------|-------|
| Unit (Rails models) | RSpec | Validations, scopes, callbacks |
| Request (Rails API) | RSpec | Full HTTP request/response cycle |
| Unit (React components) | Jest + RTL | Component rendering, user interactions |
| Accessibility | jest-axe | WCAG 2.1 AA compliance per component |
| Integration (E2E) | Deferred | Full-stack tests deferred to task phase decision |

**Alternatives Considered**:
- **Minitest**: Built into Rails, but RSpec's describe/context/it syntax is more expressive for BDD and aligns better with TDD workflow (Constitution Principle IV).
- **Cypress/Playwright for E2E**: Valuable but deferred — Constitution Principle II (Incremental Development) favors shipping unit/request tests first.

---

### 6. Frontend State Management

**Decision**: React's built-in `useState` + `useEffect` with a custom hook (`useTasks`)

**Rationale**:
- Single entity (Task) with simple CRUD operations does not warrant a global state library.
- A custom `useTasks` hook encapsulates all task state and API calls, providing a clean interface to components.
- If state complexity grows, the hook can be refactored to use `useReducer` without changing component interfaces.

**Alternatives Considered**:
- **Redux/Zustand**: Adds unnecessary boilerplate and dependency for a single-entity, single-view application.
- **React Query/TanStack Query**: Provides caching and optimistic updates, but the overhead of an additional dependency isn't justified for a single-user app with one resource. Could be adopted later if needed.
- **Context API**: Viable, but the app has a flat component tree; prop drilling through 2-3 levels is manageable.

---

### 7. CORS Configuration

**Decision**: Configure Rails CORS to allow requests from the frontend origin

**Rationale**:
- React SPA and Rails API run on different ports/origins in Docker Compose (e.g., frontend on port 5173, backend on port 3000).
- The `rack-cors` gem provides middleware for handling CORS headers.
- Allow only the frontend origin in development; in production, restrict to the deployed frontend domain.

**Implementation**:
- Add `rack-cors` to Gemfile.
- Configure in `config/initializers/cors.rb` with the frontend origin from an environment variable.

---

### 8. Docker Compose Architecture

**Decision**: Three-service Docker Compose setup (frontend, backend, db)

**Rationale**:
- Satisfies TC-004 (Docker orchestration requirement).
- Clear service separation enables independent scaling and deployment.
- Named volume for PostgreSQL data ensures persistence across container restarts.
- Health checks on the database service ensure Rails doesn't start before PostgreSQL is ready.

**Service Layout**:
| Service | Image/Build | Port | Depends On |
|---------|-------------|------|------------|
| db | postgres:16 | 5432 (internal) | — |
| backend | Custom (Ruby 3.3) | 3000 | db |
| frontend | Custom (Node 20) | 5173 | backend |

---

## Summary of Decisions

| Area | Decision | Key Rationale |
|------|----------|---------------|
| Backend framework | Rails 7.1 API-only | Convention-over-config, built-in ORM, matches TC-002 |
| Frontend framework | React 18 + TypeScript + Vite | Type safety, fast builds, matches TC-001 |
| Database | PostgreSQL 16 | Required by TC-003, Constitution Principle X |
| Error format | `{ errors: [{ field, message }] }` | Required by FR-016 |
| Backend testing | RSpec + FactoryBot | Expressive BDD syntax, Constitution Principle IV alignment |
| Frontend testing | Jest + RTL + jest-axe | User-centric testing, accessibility checks |
| State management | useState + custom hook | Simplicity; single entity doesn't warrant external library |
| CORS | rack-cors gem | Cross-origin SPA↔API communication |
| Orchestration | Docker Compose (3 services) | Matches TC-004, reproducible local environment |
