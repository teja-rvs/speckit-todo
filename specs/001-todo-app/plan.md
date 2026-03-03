# Implementation Plan: Daily Activity Tracker (ToDo App)

**Branch**: `001-todo-app` | **Date**: 2026-03-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-todo-app/spec.md`

## Summary

Build a single-user daily activity tracker as a web application. The frontend is a React 18 SPA (TypeScript, Vite) that communicates with a Rails 7.1 API-only backend backed by PostgreSQL 16. Users can create, view, edit, toggle completion, and delete tasks. The full stack is orchestrated via Docker Compose. The implementation follows TDD (Red → Green → Refactor), enforces WCAG 2.1 AA accessibility, and uses parameterized queries for all database access.

## Technical Context

**Language/Version**: Ruby 3.3 (Rails 7.1 API-only), TypeScript 5.x (React 18)
**Primary Dependencies**: Rails 7.1, React 18, Axios, Vite 5, ActiveModel::Serializers, rack-cors
**Storage**: PostgreSQL 16 (via Docker)
**Testing**: RSpec 6.1 + FactoryBot (backend); Jest + React Testing Library + jest-axe (frontend)
**Target Platform**: Web (browser-based SPA + JSON API)
**Project Type**: Web application (SPA frontend + API backend)
**Performance Goals**: Task list loads within 2 seconds (SC-002); visual feedback within 1 second (SC-007)
**Constraints**: Single-user, no authentication; task title max 500 characters; PostgreSQL required
**Scale/Scope**: Single entity (Task), 5 API endpoints, ~5 React components, Docker Compose orchestration

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Evidence |
|---|-----------|--------|----------|
| I | User-Centered Features | PASS | All four user stories (Create, View, Complete, Delete) are backed by concrete scenarios in the spec. Edit capability added via clarification session. |
| II | Incremental Development | PASS | User stories are prioritized P1–P4 with independent testability. Each can be built and verified independently. |
| III | Spec Before Code | PASS | `spec.md` is written, reviewed, and stored under `specs/001-todo-app/`. This plan precedes implementation. |
| IV | Test-Driven Development | PLAN | TDD workflow (Red → Green → Refactor) is mandated. RSpec for backend, Jest+RTL for frontend. Tasks must enforce the cycle. |
| V | Adherence to Design Principles | PASS | Rails conventions (MVC, RESTful routing), React component composition, single-responsibility serializers. Documented in research.md. |
| VI | Accessibility First | PLAN | WCAG 2.1 AA required. Semantic HTML, keyboard operability, visible focus indicators, contrast ratios. jest-axe integrated for automated checks. Spec includes accessibility acceptance scenario consideration. |
| VII | Security by Default | PASS | Server-side validation on all inputs (ActiveRecord validations + DB constraints). No secrets in source code (env vars via Docker Compose). No auth needed (single-user). Parameterized queries via ActiveRecord. rack-cors restricts origins. |
| VIII | CI/CD | PLAN | Docker Compose provides reproducible builds. CI pipeline configuration deferred to task phase — must include lint, test, accessibility, and security checks. |
| IX | Living Documentation | PLAN | Quickstart.md, API contract, data model are generated. README exists at repo root. Inline comments explain "why." ADRs captured in research.md decisions. |
| X | Relational Data Persistence | PASS | PostgreSQL with explicit column types, constraints (NOT NULL, CHECK), composite index. Versioned migration. Parameterized queries via ActiveRecord ORM. |
| XI | End-to-End Testing | PLAN | E2e test tooling (Playwright or Cypress) must be selected and integrated during task phase. Critical user journeys (create, view, toggle, delete) require e2e coverage. |

**Gate Result**: PASS — No violations. Items marked PLAN will be addressed during task generation and implementation phases.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-app/
├── plan.md              # This file
├── research.md          # Phase 0 output — technology decisions and rationale
├── data-model.md        # Phase 1 output — Task entity schema and validations
├── quickstart.md        # Phase 1 output — setup and run instructions
├── contracts/
│   └── api.md           # Phase 1 output — REST API contract
├── checklists/
│   └── requirements.md  # Requirements traceability checklist
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── controllers/
│   │   ├── application_controller.rb     # Base controller with error handling
│   │   └── api/v1/
│   │       └── tasks_controller.rb       # CRUD actions for tasks
│   ├── models/
│   │   ├── application_record.rb         # Base model
│   │   └── task.rb                       # Task model with validations
│   └── serializers/
│       └── task_serializer.rb            # JSON serialization
├── config/
│   ├── application.rb                    # API-only mode configuration
│   ├── database.yml                      # PostgreSQL connection (env vars)
│   ├── routes.rb                         # RESTful task routes
│   ├── initializers/
│   │   └── cors.rb                       # CORS for frontend origin
│   ├── environments/
│   │   ├── development.rb
│   │   ├── test.rb
│   │   └── production.rb
│   └── puma.rb                           # Web server configuration
├── db/
│   ├── migrate/
│   │   └── 20260302000000_create_tasks.rb
│   └── schema.rb
├── spec/
│   ├── factories/tasks.rb                # FactoryBot task factory
│   ├── models/task_spec.rb               # Model validation specs
│   ├── requests/api/v1/tasks_spec.rb     # Request specs for API contract
│   ├── rails_helper.rb
│   └── spec_helper.rb
├── Dockerfile
└── Gemfile

frontend/
├── src/
│   ├── components/
│   │   ├── TaskForm.tsx                  # Task creation/edit form
│   │   ├── TaskList.tsx                  # Task list container
│   │   ├── TaskItem.tsx                  # Individual task row
│   │   ├── EmptyState.tsx                # Empty list message
│   │   └── DeleteConfirmation.tsx        # Delete confirmation modal
│   ├── services/
│   │   └── taskService.ts                # Axios API client
│   ├── types/
│   │   └── task.ts                       # TypeScript interfaces
│   ├── App.tsx                           # Root component
│   ├── App.css                           # Application styles
│   └── main.tsx                          # React entry point
├── tests/
│   ├── components/
│   │   ├── TaskForm.test.tsx
│   │   ├── TaskList.test.tsx
│   │   ├── TaskItem.test.tsx
│   │   ├── EmptyState.test.tsx
│   │   ├── DeleteConfirmation.test.tsx
│   │   └── accessibility.test.tsx        # jest-axe WCAG checks
│   ├── services/
│   │   └── taskService.test.ts           # API service unit tests
│   └── setupTests.ts
├── e2e/
│   ├── create-task.spec.ts              # US1 E2E tests
│   ├── view-tasks.spec.ts              # US2 E2E tests
│   ├── toggle-task.spec.ts             # US3 E2E tests
│   ├── delete-task.spec.ts             # US4 E2E tests
│   ├── full-journey.spec.ts            # Full user journey (includes US5 edit)
│   ├── accessibility.spec.ts           # axe-core accessibility checks
│   ├── performance.spec.ts             # Performance validation
│   └── helpers.ts                       # Shared E2E utilities
├── index.html
├── Dockerfile
├── package.json
├── playwright.config.ts                  # Playwright configuration
├── tsconfig.json
├── vite.config.ts
└── jest.config.ts

docker-compose.yml                        # 3-service orchestration (db, backend, frontend)
```

**Structure Decision**: Web application structure (Option 2) selected — separate `backend/` and `frontend/` directories reflecting the decoupled API + SPA architecture. This maps directly to the Docker Compose service layout and allows independent deployment.

## Post-Design Constitution Re-Check

*Re-evaluated after Phase 1 design artifacts are complete.*

| # | Principle | Pre-Design | Post-Design | Notes |
|---|-----------|-----------|-------------|-------|
| I | User-Centered | PASS | PASS | All stories mapped to API endpoints and UI components |
| II | Incremental | PASS | PASS | P1–P4 supports incremental delivery; independent API + UI paths |
| III | Spec Before Code | PASS | PASS | Full spec → plan → design artifact chain complete |
| IV | TDD | PLAN | PASS | Test pyramid defined; RSpec + Jest + RTL + jest-axe in place |
| V | Design Principles | PASS | PASS | MVC, RESTful, component composition, serializer separation |
| VI | Accessibility | PLAN | PASS | jest-axe integrated; accessibility.test.tsx exists; semantic HTML mandated |
| VII | Security | PASS | PASS | Dual enforcement (DB + ActiveRecord); env vars; CORS restricted |
| VIII | CI/CD | PLAN | PLAN | Docker Compose ready; CI pipeline config deferred to task phase |
| IX | Living Documentation | PLAN | PASS | quickstart.md, contracts/api.md, data-model.md, research.md complete |
| X | Relational Data | PASS | PASS | Explicit types, CHECK constraint, composite index, reversible migration |
| XI | E2E Testing | PLAN | PLAN | Deferred to task phase — Playwright/Cypress selection required |

**Post-Design Gate Result**: PASS — No violations. CI/CD pipeline and E2E tooling deferred appropriately.

## Complexity Tracking

| Deviation | Constitution Ref | Why Accepted | Status |
|-----------|-----------------|-------------|--------|
| API docs are hand-written (`contracts/api.md`) instead of auto-generated from source | IX — scope exception added in v1.6.2 for single-resource APIs (≤5 endpoints) | Single-resource API with 5 endpoints; hand-written contract validated via request specs that assert exact response shapes. | **Resolved** — Constitution v1.6.2 formally covers this via scope exception. Remediation path remains: adopt `rswag` if API grows beyond a single resource. |
| Architecture decisions stored in `research.md` instead of `docs/decisions/` | IX — scope exception added in v1.6.2 for single-feature projects | All 8 decisions are contained within a single feature's research phase and tightly coupled to the spec. | **Resolved** — Constitution v1.6.2 formally covers this via scope exception. Remediation path remains: extract to individual ADR files when project grows beyond a single feature. |
