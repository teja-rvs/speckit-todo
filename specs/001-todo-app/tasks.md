# Tasks: Daily Activity Tracker (ToDo App)

**Input**: Design documents from `/specs/001-todo-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md, quickstart.md

**Tests**: Included — plan.md mandates TDD (Red → Green → Refactor) per Constitution Principle IV.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/` (Rails API), `frontend/` (React SPA)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, Docker orchestration, and skeleton configuration

- [x] T001 Create docker-compose.yml with three services (db, backend, frontend) per research.md Section 8 in docker-compose.yml
- [x] T002 Initialize Rails 7.1 API-only backend with Gemfile (rails, pg, rack-cors, active_model_serializers, puma, rspec-rails, factory_bot_rails) in backend/Gemfile
- [x] T003 [P] Configure Rails application skeleton (API-only mode, database.yml with env vars, puma.rb, boot.rb, environment.rb, environments/) in backend/config/
- [x] T004 [P] Initialize Vite 5 + React 18 + TypeScript 5.x frontend with dependencies (axios, jest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, jest-axe) in frontend/package.json
- [x] T005 [P] Create backend Dockerfile (Ruby 3.3 base) in backend/Dockerfile
- [x] T006 [P] Create frontend Dockerfile (Node 20 base) in frontend/Dockerfile
- [x] T007 [P] Configure TypeScript (frontend/tsconfig.json) and Vite (frontend/vite.config.ts) settings
- [x] T008 [P] Configure Jest for frontend (frontend/jest.config.ts, frontend/tests/setupTests.ts)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Create tasks table migration with title (varchar 500, NOT NULL), completed (boolean, NOT NULL, default false), timestamps, composite index on [completed, created_at], and CHECK constraint for non-empty title in backend/db/migrate/20260302000000_create_tasks.rb
- [x] T010 Implement Task model with ActiveRecord validations (presence + length for title, inclusion for completed) in backend/app/models/task.rb
- [x] T011 [P] Create ApplicationRecord base model in backend/app/models/application_record.rb
- [x] T012 [P] Implement ApplicationController with rescue_from handlers for ActiveRecord::RecordNotFound (404) and ActiveRecord::RecordInvalid (422) using standard error envelope `{ errors: [{ field, message }] }` per FR-016 in backend/app/controllers/application_controller.rb
- [x] T013 [P] Create TaskSerializer with attributes (id, title, completed, created_at, updated_at) in backend/app/serializers/task_serializer.rb
- [x] T014 Configure RESTful routes for tasks resource (api/v1 namespace) in backend/config/routes.rb
- [x] T015 [P] Configure CORS to allow frontend origin via rack-cors in backend/config/initializers/cors.rb
- [x] T016 [P] Create RSpec configuration (backend/spec/rails_helper.rb, backend/spec/spec_helper.rb) and FactoryBot task factory in backend/spec/factories/tasks.rb
- [x] T017 [P] Create TypeScript interfaces (Task, ApiError, ApiErrorResponse) per contracts/api.md in frontend/src/types/task.ts
- [x] T018 [P] Implement Axios-based task API service with all CRUD methods (list, create, show, update, delete) in frontend/src/services/taskService.ts
- [x] T019 Create App shell with root layout structure in frontend/src/main.tsx, frontend/src/App.tsx, frontend/src/App.css, and frontend/index.html
- [x] T077 [P] Write unit tests for Axios task API service (list, create, show, update, delete) in frontend/tests/services/taskService.test.ts

**Checkpoint**: Foundation ready — database, model, API skeleton, frontend scaffold, and API service all in place. User story implementation can now begin.

---

## Phase 3: User Story 1 — Create a Task (Priority: P1) 🎯 MVP

**Goal**: Users can create a new task by providing a title; the task is saved and appears in the list as incomplete by default.

**Independent Test**: Create a task with a title via the API and verify it returns 201 with correct attributes. Create a task via the UI form and verify it renders. Attempt creation with blank/too-long title and verify validation errors.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T020 [P] [US1] Write Task model specs for creation validations (presence, max length 500, default completed false) in backend/spec/models/task_spec.rb
- [x] T021 [P] [US1] Write request spec for POST /api/v1/tasks — success (201), blank title (422), title too long (422) — in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T022 [P] [US1] Write TaskForm component test (renders input and submit button, submits valid title, shows validation error for blank input) in frontend/tests/components/TaskForm.test.tsx
- [x] T023 [P] [US1] Write accessibility test for TaskForm (labels, ARIA, keyboard submit) using jest-axe in frontend/tests/components/accessibility.test.tsx

### Implementation for User Story 1

- [x] T024 [US1] Implement create action in backend/app/controllers/api/v1/tasks_controller.rb (strong params, Task.create!, render serialized task with 201)
- [x] T025 [US1] Implement TaskForm component with controlled input, submit handler, and inline validation in frontend/src/components/TaskForm.tsx
- [x] T026 [US1] Create useTasks custom hook with createTask function and task list state in frontend/src/App.tsx
- [x] T027 [US1] Integrate TaskForm into App layout, wire to useTasks hook, and display success/error feedback in frontend/src/App.tsx

**Checkpoint**: User Story 1 is fully functional — users can create tasks. This is the MVP. Verify: POST a task via curl, see 201 response. Submit form in browser, see task created.

---

## Phase 4: User Story 2 — View Tasks (Priority: P2)

**Goal**: Users can view all tasks with titles and completion statuses; empty state shown when no tasks exist; incomplete tasks listed before completed tasks.

**Independent Test**: Fetch GET /api/v1/tasks with seeded data and verify ordering (incomplete first, then completed, each by created_at asc). Render TaskList with tasks and verify each title/status visible. Render empty list and verify empty state message.

### Tests for User Story 2 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T028 [P] [US2] Write request spec for GET /api/v1/tasks — returns all tasks ordered (incomplete first, completed second, each by created_at asc), empty array when none — in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T029 [P] [US2] Write request spec for GET /api/v1/tasks/:id — success (200), not found (404) — in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T030 [P] [US2] Write TaskList component test (renders list of tasks, each with title and status) in frontend/tests/components/TaskList.test.tsx
- [x] T031 [P] [US2] Write TaskItem component test (renders title, shows completion status visually) in frontend/tests/components/TaskItem.test.tsx
- [x] T032 [P] [US2] Write EmptyState component test (renders message and guidance to create first task) in frontend/tests/components/EmptyState.test.tsx
- [x] T033 [P] [US2] Write accessibility tests for TaskList, TaskItem, and EmptyState using jest-axe in frontend/tests/components/accessibility.test.tsx

### Implementation for User Story 2

- [x] T034 [US2] Implement index action (Task.order(completed: :asc, created_at: :asc)) and show action in backend/app/controllers/api/v1/tasks_controller.rb
- [x] T035 [P] [US2] Implement EmptyState component with message and create-task guidance in frontend/src/components/EmptyState.tsx
- [x] T036 [P] [US2] Implement TaskItem component displaying title and completion status with visual distinction (strikethrough, muted text for completed) in frontend/src/components/TaskItem.tsx
- [x] T037 [US2] Implement TaskList component that maps tasks to TaskItem and shows EmptyState when empty in frontend/src/components/TaskList.tsx
- [x] T038 [US2] Add fetchTasks to useTasks hook with useEffect for initial load, integrate TaskList into App layout in frontend/src/App.tsx
- [x] T039 [US2] Style task list with visual distinction between completed and incomplete tasks (completed: strikethrough, muted; incomplete: normal weight) in frontend/src/App.css

**Checkpoint**: User Stories 1 AND 2 are functional — users can create and view tasks with proper ordering and empty state. Verify: create multiple tasks, refresh page, see ordered list.

---

## Phase 5: User Story 3 — Mark a Task as Complete (Priority: P3)

**Goal**: Users can toggle a task between complete and incomplete with a single action; visual status updates immediately; only the targeted task changes.

**Independent Test**: PATCH a task with `completed: true` and verify 200 with updated status. Toggle back to false and verify. Click checkbox in UI and verify visual change.

### Tests for User Story 3 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T040 [P] [US3] Write request spec for PATCH /api/v1/tasks/:id — toggle completed true/false (200), not found (404) — in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T041 [P] [US3] Write TaskItem toggle test (clicking checkbox toggles completion, calls API, updates display) in frontend/tests/components/TaskItem.test.tsx

### Implementation for User Story 3

- [x] T042 [US3] Implement update action in backend/app/controllers/api/v1/tasks_controller.rb (strong params for completed and title, task.update!, render serialized task)
- [x] T043 [US3] Add toggle completion handler to TaskItem (checkbox/button, onClick calls API) in frontend/src/components/TaskItem.tsx
- [x] T044 [US3] Add toggleTask to useTasks hook, wire to TaskItem onToggle prop in frontend/src/App.tsx
- [x] T045 [US3] Add immediate visual feedback for toggle action (optimistic update or loading state) in frontend/src/components/TaskItem.tsx

**Checkpoint**: User Stories 1, 2, AND 3 are functional — users can create, view, and toggle tasks. Verify: create tasks, toggle some complete, verify list reordering.

---

## Phase 6: User Story 4 — Delete a Task (Priority: P4)

**Goal**: Users can delete a task permanently after confirming the action; only the targeted task is removed; cancelled deletion preserves the task.

**Independent Test**: DELETE /api/v1/tasks/:id and verify 204 No Content. Attempt delete on non-existent ID and verify 404. Click delete in UI, confirm, verify task removed. Cancel deletion, verify task remains.

### Tests for User Story 4 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T046 [P] [US4] Write request spec for DELETE /api/v1/tasks/:id — success (204), not found (404) — in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T047 [P] [US4] Write DeleteConfirmation component test (renders confirmation prompt, confirm triggers delete, cancel dismisses) in frontend/tests/components/DeleteConfirmation.test.tsx
- [x] T048 [P] [US4] Write accessibility test for DeleteConfirmation (focus trap, ARIA, keyboard Escape to cancel) using jest-axe in frontend/tests/components/accessibility.test.tsx

### Implementation for User Story 4

- [x] T049 [US4] Implement destroy action in backend/app/controllers/api/v1/tasks_controller.rb (task.destroy!, head :no_content)
- [x] T050 [US4] Implement DeleteConfirmation modal component with confirm/cancel actions and accessible focus management in frontend/src/components/DeleteConfirmation.tsx
- [x] T051 [US4] Add delete button to TaskItem that triggers DeleteConfirmation modal in frontend/src/components/TaskItem.tsx
- [x] T052 [US4] Add deleteTask to useTasks hook, wire to TaskItem onDelete prop in frontend/src/App.tsx
- [x] T053 [US4] Add visual feedback for delete action (task removal animation or immediate removal) in frontend/src/App.css

**Checkpoint**: All four user stories are functional — full CRUD is operational. Verify: create, view, toggle, and delete tasks end-to-end.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edit title support (FR-015), comprehensive accessibility, performance validation, documentation

- [x] T054 [P] [US5] Write request spec for PATCH /api/v1/tasks/:id (edit title — blank title 422, too long 422, success 200) in backend/spec/requests/api/v1/tasks_spec.rb
- [x] T055 [P] [US5] Write TaskItem inline-edit test (double-click/edit button enables editing, save commits, cancel reverts) in frontend/tests/components/TaskItem.test.tsx
- [x] T056 [US5] Implement inline title editing on TaskItem (edit mode with input, save/cancel, validation, API call) in frontend/src/components/TaskItem.tsx
- [x] T057 [US5] Add updateTask (title edit) to useTasks hook, wire to TaskItem onEdit prop in frontend/src/App.tsx
- [x] T058 [P] Run full accessibility audit with jest-axe across all components, fix any violations in frontend/tests/components/accessibility.test.tsx
- [x] T059 [P] Performance validation — verify task list loads within 2 seconds (SC-002) and visual feedback within 1 second (SC-007)
- [x] T060 [P] Update README.md with project overview, setup instructions, and architecture summary
- [x] T061 Run quickstart.md validation — full stack smoke test (docker compose up, create/view/toggle/delete tasks)
- [x] T078 [P] Configure Puma request body size limit to prevent oversized payload denial-of-service per spec security edge cases in backend/config/puma.rb
- [x] T079 Validate user-friendly feedback messages exist for all actions (create success, toggle, edit, delete) and error states per FR-014 across frontend/src/components/
- [x] T080 [P] Validate SC-001 (create task < 10s) and SC-004 (delete task < 5s including confirmation) performance targets via E2E test timing

---

## Phase 8: End-to-End Tests (Constitution Principle XI)

**Purpose**: Full-stack browser tests covering critical user journeys. Deferred from plan phase per Constitution Principle II (Incremental Development). All unit, integration, and accessibility tests are in place — E2E tests are the final testing layer.

- [x] T062 Select E2E framework (Playwright recommended over Cypress for modern React + Rails stacks) and add to frontend dependencies in frontend/package.json
- [x] T063 Configure Playwright with base URL, browser settings, and Docker-aware config in frontend/playwright.config.ts
- [x] T064 [P] [US1] E2E test: Create a task — navigate to app, type title in form, submit, verify task appears in list as incomplete in frontend/e2e/create-task.spec.ts
- [x] T065 [P] [US1] E2E test: Validation — attempt to create task with empty title, verify error shown; attempt with 501-char title, verify error in frontend/e2e/create-task.spec.ts
- [x] T066 [P] [US2] E2E test: View tasks — seed tasks via API, navigate to app, verify all tasks visible with correct titles and statuses, verify ordering (incomplete first) in frontend/e2e/view-tasks.spec.ts
- [x] T067 [P] [US2] E2E test: Empty state — navigate to app with no tasks, verify empty state message and guidance displayed in frontend/e2e/view-tasks.spec.ts
- [x] T068 [P] [US3] E2E test: Toggle completion — create task, click checkbox to mark complete, verify visual change (strikethrough), toggle back to incomplete in frontend/e2e/toggle-task.spec.ts
- [x] T069 [P] [US4] E2E test: Delete task — create task, click delete, confirm in modal, verify task removed from list in frontend/e2e/delete-task.spec.ts
- [x] T070 [P] [US4] E2E test: Cancel delete — create task, click delete, cancel in modal, verify task still present in frontend/e2e/delete-task.spec.ts
- [x] T071 E2E test: Full user journey — create 3 tasks, view list, toggle one complete, edit one title, delete one, verify final state in frontend/e2e/full-journey.spec.ts
- [x] T072 [P] E2E accessibility: Run axe-core checks during key user journeys (empty state, populated list, form interaction, modal open) in frontend/e2e/accessibility.spec.ts
- [x] T073 Update docker-compose.yml or add script for running E2E tests against the full Docker stack
- [x] T082 [P] [US5] E2E test: Edit task title — create task, activate edit mode, change title, verify updated title persisted in frontend/e2e/edit-task.spec.ts
- [x] T083 [P] E2E test: Rapid consecutive actions — create 10 tasks in rapid succession, verify all 10 appear in the list with zero data loss in frontend/e2e/create-task.spec.ts
- [x] T084 [P] E2E test: Concurrent delete — create task, delete via API (simulating another session), attempt UI delete, verify graceful "Task not found" error in frontend/e2e/delete-task.spec.ts

**Checkpoint**: All testing layers complete — unit (RSpec + Jest), integration (request specs + RTL), accessibility (jest-axe + axe-core), and E2E (Playwright). Constitution Principle XI satisfied.

---

## Phase 9: CI/CD Pipeline (Constitution Principle VIII)

**Purpose**: Automated CI pipeline with linting, testing, accessibility checks, and dependency security scanning. Constitution Principle VIII requires fail-fast pipeline with linting first.

- [x] T074 [P] Configure CI pipeline in .github/workflows/ci.yml with linting stage (RuboCop for backend, ESLint for frontend) that runs before tests per Constitution Principle VIII fail-fast requirement; accessibility checks (jest-axe, axe-core) integrated into test stages per Constitution Principle VI
- [x] T075 [P] Add dependency security scanning to CI pipeline (bundler-audit for backend, npm audit for frontend) that blocks merge on critical/high findings per Constitution Principle VII
- [x] T076 Validate full CI pipeline runs successfully — lint → unit tests → E2E tests → security scan — all stages gated
- [x] T081 [P] Add documentation validation stage to CI pipeline (markdown lint, link checking) per Constitution Principle IX in .github/workflows/ci.yml

**Checkpoint**: CI/CD pipeline satisfies Constitution Principle VIII — automated, fail-fast, with all quality gates enforced.

---

## Dependencies & Execution Order

### Completion Status

- **Phases 1–6**: ✅ COMPLETE (54/54 tasks)
- **Phase 7 (Polish)**: ✅ COMPLETE (11/11 tasks)
- **Phase 8 (E2E Tests)**: ✅ COMPLETE (15/15 tasks)
- **Phase 9 (CI/CD)**: ✅ COMPLETE (4/4 tasks)

### Phase Dependencies

- **Setup (Phase 1)**: ✅ COMPLETE
- **Foundational (Phase 2)**: ✅ COMPLETE
- **User Stories (Phases 3–6)**: ✅ ALL COMPLETE
- **Polish (Phase 7)**: ✅ COMPLETE
- **E2E Tests (Phase 8)**: ✅ COMPLETE
- **CI/CD Pipeline (Phase 9)**: ✅ COMPLETE

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) — Independently testable; UI components integrate with US1 naturally
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) — Backend is independent; frontend depends on TaskItem from US2
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) — Backend is independent; frontend depends on TaskItem from US2

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD Red → Green → Refactor)
- Backend tests → backend implementation
- Frontend tests → frontend implementation
- Core implementation before integration with App
- Story verified at checkpoint before moving to next priority

### Parallel Opportunities

- **Phase 1**: T003, T004, T005, T006, T007, T008 can all run in parallel after T001/T002
- **Phase 2**: T011, T012, T013, T015, T016, T017, T018 can run in parallel
- **Each story**: All test tasks marked [P] can run in parallel within that story
- **Cross-story**: With multiple developers, US1 and US2 backend work can run in parallel; US3 and US4 backend work can run in parallel
- **Frontend components**: EmptyState (T035) and TaskItem (T036) can be built in parallel within US2

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (TDD — Red phase):
Task T020: "Task model specs for creation validations in backend/spec/models/task_spec.rb"
Task T021: "Request spec for POST /api/v1/tasks in backend/spec/requests/api/v1/tasks_spec.rb"
Task T022: "TaskForm component test in frontend/tests/components/TaskForm.test.tsx"
Task T023: "Accessibility test for TaskForm in frontend/tests/components/accessibility.test.tsx"

# Then implement (TDD — Green phase):
Task T024: "Create action in backend controller" (makes T021 pass)
Task T025: "TaskForm component" (makes T022, T023 pass)
```

## Parallel Example: User Story 2

```bash
# Launch all tests for User Story 2 together (TDD — Red phase):
Task T028: "Request spec for GET /api/v1/tasks"
Task T029: "Request spec for GET /api/v1/tasks/:id"
Task T030: "TaskList component test"
Task T031: "TaskItem component test"
Task T032: "EmptyState component test"
Task T033: "Accessibility tests for list components"

# Then implement backend + independent frontend components in parallel:
Task T034: "Index + show actions in controller"
Task T035: "EmptyState component" [P]
Task T036: "TaskItem component" [P]
# Then compose:
Task T037: "TaskList component" (depends on T035, T036)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (docker-compose, project skeletons)
2. Complete Phase 2: Foundational (migration, model, serializer, routes, API service)
3. Complete Phase 3: User Story 1 — Create a Task
4. **STOP and VALIDATE**: POST /api/v1/tasks returns 201, form submits in browser
5. Deploy/demo if ready — users can capture daily activities

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (**MVP!**)
3. Add User Story 2 → Test independently → Deploy/Demo (users see their tasks)
4. Add User Story 3 → Test independently → Deploy/Demo (users track progress)
5. Add User Story 4 → Test independently → Deploy/Demo (users clean up list)
6. Polish phase → Edit titles, accessibility audit, documentation

### Parallel Team Strategy

With multiple developers after Foundational is complete:

1. **Developer A**: User Story 1 (backend + frontend) → User Story 3 (backend)
2. **Developer B**: User Story 2 (backend + frontend) → User Story 4 (backend)
3. **Developer C**: User Story 3 (frontend, after TaskItem from US2) → User Story 4 (frontend)
4. All: Polish phase together

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable at its checkpoint
- TDD enforced: write tests FIRST, verify they FAIL, then implement
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
- Backend request specs all accumulate in backend/spec/requests/api/v1/tasks_spec.rb
- Frontend accessibility tests all accumulate in frontend/tests/components/accessibility.test.tsx
- The useTasks custom hook (research.md Section 6) centralizes state management in App.tsx
