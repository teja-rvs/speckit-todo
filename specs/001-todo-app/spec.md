# Feature Specification: Daily Activity Tracker (ToDo App)

**Feature Branch**: `001-todo-app`  
**Created**: 2026-03-02  
**Status**: Draft  
**Input**: User description: "Build an application that can help me organize and track my daily activities (ToDo App). I should be able to create a task. Mark the task as complete. View the task. Delete a task."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create a Task (Priority: P1)

As a user, I want to create a new task so that I can capture an activity I need to complete. I provide a title for the task, and the system saves it to my task list. The newly created task appears in my list as incomplete by default.

**Why this priority**: Creating tasks is the foundational action. Without the ability to add tasks, no other feature delivers value. This alone constitutes a minimal viable product — a user can start capturing their daily activities.

**Independent Test**: Can be fully tested by creating a task with a title and verifying it appears in the task list as incomplete. Delivers the core value of capturing activities.

**Acceptance Scenarios**:

1. **Given** I am on the task list view, **When** I provide a task title and confirm creation, **Then** the task is added to my list with an incomplete status and the current date as its creation date.
2. **Given** I am creating a task, **When** I attempt to create a task without a title, **Then** the system prevents creation and informs me that a title is required.
3. **Given** I have existing tasks in my list, **When** I create a new task, **Then** it appears in the list alongside my existing tasks.
4. *(Accessibility)* **Given** I am using only a keyboard, **When** I type a task title and press Enter, **Then** the task is created and focus moves to a confirmation or the updated task list. The form input has a visible label, and validation errors are announced to screen readers via an ARIA live region.

**E2E Validation**: Scenarios 1–3 validated by `frontend/e2e/create-task.spec.ts`.

---

### User Story 2 - View Tasks (Priority: P2)

As a user, I want to view all my tasks so that I can see what activities I have planned and which ones are completed. The task list shows each task's title and completion status, giving me a clear overview of my daily activities.

**Why this priority**: Viewing tasks is essential for the user to get value from any tasks they've created. Without visibility into the task list, creating tasks has limited utility. This is the second most critical feature for a functional MVP.

**Independent Test**: Can be fully tested by viewing a list of previously created tasks and confirming each task's title and status are visible. Delivers the value of activity awareness and planning.

**Acceptance Scenarios**:

1. **Given** I have multiple tasks in my list, **When** I view my task list, **Then** I see all tasks with their titles and completion statuses.
2. **Given** I have no tasks, **When** I view my task list, **Then** I see a clear indication that no tasks exist yet, with guidance on how to create one.
3. **Given** I have a mix of completed and incomplete tasks, **When** I view my task list, **Then** I can distinguish between completed and incomplete tasks at a glance.
4. *(Accessibility)* **Given** I am using a screen reader, **When** I navigate the task list, **Then** each task's title and completion status are announced. The list uses semantic HTML (`<ul>`/`<li>` or equivalent landmark), and completed tasks are conveyed via more than color alone (e.g., strikethrough text, "completed" label).

**E2E Validation**: Scenarios 1–3 validated by `frontend/e2e/view-tasks.spec.ts`.

---

### User Story 3 - Mark a Task as Complete (Priority: P3)

As a user, I want to mark a task as complete so that I can track my progress on daily activities. When I mark a task complete, its status visually changes to reflect completion, and it remains in my list for reference.

**Why this priority**: Tracking completion is the core value proposition of a ToDo app — it transforms a simple list into a productivity tracking tool. It depends on tasks existing (P1) and being viewable (P2).

**Independent Test**: Can be fully tested by marking an existing incomplete task as complete and verifying its status changes. Delivers the value of progress tracking and accomplishment visibility.

**Acceptance Scenarios**:

1. **Given** I have an incomplete task, **When** I mark it as complete, **Then** the task's status changes to complete and this is visually reflected in the list.
2. **Given** I have a completed task, **When** I mark it as incomplete, **Then** the task's status reverts to incomplete, allowing me to re-track it.
3. **Given** I have multiple tasks, **When** I mark one as complete, **Then** only that specific task's status changes; all other tasks remain unchanged.
4. *(Accessibility)* **Given** I am using only a keyboard, **When** I focus a task's checkbox and press Space/Enter, **Then** the task's completion status toggles and a screen reader announces the new state (e.g., "Task marked as complete").

**E2E Validation**: Scenarios 1–3 validated by `frontend/e2e/toggle-task.spec.ts`.

---

### User Story 4 - Delete a Task (Priority: P4)

As a user, I want to delete a task so that I can remove activities that are no longer relevant and keep my list clean. When I delete a task, it is permanently removed from my list.

**Why this priority**: Deletion is a housekeeping feature that improves usability over time. While important for long-term use, users can get value from the app without it initially. It also carries risk (permanent data loss), so it requires confirmation.

**Independent Test**: Can be fully tested by deleting an existing task and verifying it no longer appears in the task list. Delivers the value of list cleanliness and relevance.

**Acceptance Scenarios**:

1. **Given** I have a task in my list, **When** I choose to delete it and confirm the action, **Then** the task is permanently removed from my list.
2. **Given** I am about to delete a task, **When** the system prompts me for confirmation, **Then** I can cancel the deletion and the task remains in my list.
3. **Given** I have multiple tasks, **When** I delete one task, **Then** only that specific task is removed; all other tasks remain unchanged.
4. *(Accessibility)* **Given** the delete confirmation modal is open, **When** I press Escape or Tab, **Then** focus is trapped within the modal, Escape dismisses it, and focus returns to the triggering delete button. The modal has an accessible name (e.g., `aria-labelledby`) and the confirmation/cancel buttons are keyboard-operable.

**E2E Validation**: Scenarios 1–3 validated by `frontend/e2e/delete-task.spec.ts`.

---

### User Story 5 - Edit a Task Title (Priority: P5)

As a user, I want to edit a task's title after creation so that I can correct mistakes or update the description of an activity. The edited title replaces the original, subject to the same validation rules.

**Why this priority**: Editing is a convenience feature that enhances usability. Users can work around its absence by deleting and re-creating tasks. It depends on tasks existing (P1) and being viewable (P2).

**Independent Test**: Can be fully tested by editing an existing task's title via the API and UI, verifying the new title is saved and displayed, and verifying validation errors for blank or too-long titles.

**Acceptance Scenarios**:

1. **Given** I have a task in my list, **When** I activate edit mode and change the title to a valid new title, **Then** the task's title is updated and the new title is displayed in the list.
2. **Given** I am editing a task's title, **When** I attempt to save a blank title, **Then** the system prevents the save and informs me that a title is required.
3. **Given** I am editing a task's title, **When** I attempt to save a title exceeding 500 characters, **Then** the system prevents the save and informs me of the character limit.
4. **Given** I am editing a task's title, **When** I cancel the edit, **Then** the original title is restored and no changes are saved.
5. *(Accessibility)* **Given** I am using only a keyboard, **When** I activate edit mode on a task, **Then** focus moves to the edit input. I can save with Enter or cancel with Escape, and focus returns to the task item after either action.

**E2E Validation**: Scenarios 1–4 validated by `frontend/e2e/full-journey.spec.ts` (edit step).

---

### Edge Cases

- What happens when the user creates a task with an extremely long title? The system enforces a maximum title length of 500 characters (FR-013) and informs the user if the limit is exceeded.
- What happens when the user attempts to delete a task that has already been deleted (e.g., in a concurrent session)? The system MUST handle gracefully by displaying a "Task not found" error message and MUST NOT crash or leave the UI in a broken state. Validated by E2E test in `frontend/e2e/delete-task.spec.ts`.
- What happens when the task list is empty and the user tries to mark a task complete or delete? The system should clearly communicate there are no tasks to act upon.
- How does the system handle rapid consecutive actions (e.g., creating multiple tasks quickly)? The system MUST process 10 consecutive task creations without data loss — all 10 tasks MUST appear in the task list. Validated by E2E test in `frontend/e2e/create-task.spec.ts`.

#### Security Edge Cases *(Constitution Principle VII)*

- **XSS via task title**: What happens when a user submits a title containing HTML or JavaScript (e.g., `<script>alert('xss')</script>`)? The system MUST render titles as plain text, never as raw HTML. React's default JSX escaping and Rails' JSON serialization mitigate this, but the server MUST NOT store or return executable content without sanitization.
- **SQL injection via API parameters**: What happens when malicious SQL is submitted in task fields or URL parameters? ActiveRecord parameterized queries prevent SQL injection. The system MUST NOT use raw string-concatenated SQL anywhere in the codebase.
- **Mass assignment**: What happens when the API receives unexpected attributes (e.g., `id`, `created_at`) in a create or update request? Rails strong parameters MUST restrict permitted attributes to only `title` and `completed`; all other attributes MUST be silently ignored.
- **Oversized request body**: What happens when an extremely large JSON payload is submitted? The system SHOULD enforce a reasonable request body size limit at the web server (Puma) or reverse proxy level to prevent denial-of-service.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create a task by providing a title.
- **FR-002**: System MUST require a non-empty title when creating a task.
- **FR-003**: System MUST assign an incomplete status to newly created tasks by default.
- **FR-004**: System MUST record the creation date for each task automatically.
- **FR-005**: System MUST display all tasks in a list view showing each task's title and completion status, ordered with incomplete tasks first then completed tasks, each group sorted by creation date ascending.
- **FR-006**: System MUST visually distinguish between completed and incomplete tasks.
- **FR-007**: System MUST provide a clear empty state when no tasks exist.
- **FR-008**: System MUST allow users to mark an incomplete task as complete.
- **FR-009**: System MUST allow users to mark a completed task as incomplete (toggle behavior).
- **FR-010**: System MUST allow users to delete a task permanently.
- **FR-011**: System MUST require user confirmation before deleting a task.
- **FR-012**: System MUST persist tasks in a PostgreSQL database via the Rails API so data is not lost when the user leaves and returns.
- **FR-013**: System MUST enforce a maximum task title length of 500 characters.
- **FR-014**: System MUST provide clear, user-friendly feedback messages for all actions (creation, completion, editing, deletion) and error states.
- **FR-015**: System MUST allow users to edit a task's title after creation, subject to the same validation rules (non-empty, max 500 characters).
- **FR-016**: The Rails API MUST return errors in a standard JSON envelope format: `{ errors: [{ field, message }] }`, using appropriate HTTP status codes.

### Key Entities

- **Task**: Represents a single activity the user wants to track. Key attributes include a title (user-provided, required, max 500 characters), completion status (complete or incomplete, defaults to incomplete), and creation date (automatically assigned).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new task in under 10 seconds from the time they decide to add one.
- **SC-002**: Users can view their full task list within 2 seconds of opening the application.
- **SC-003**: Users can mark a task complete or incomplete with a single action (one click/tap).
- **SC-004**: Users can delete a task in under 5 seconds, including confirmation.
- **SC-005** *(Qualitative UX Goal)*: The application's interface should be intuitive enough that users can successfully create, view, complete, and delete tasks on their first attempt without external guidance. Validated through usability heuristics (clear labels, consistent interaction patterns, immediate feedback) rather than quantitative measurement.
- **SC-006**: Task data persists reliably across sessions with zero data loss under normal usage conditions.
- **SC-007**: The application provides immediate visual feedback for every user action within 1 second.

## Clarifications

### Session 2026-03-02

- Q: What platform and delivery target does this application use? → A: Web application (browser-based SPA) with React frontend, Rails API backend, PostgreSQL database, Docker for orchestration.
- Q: How should the task list be ordered? → A: Incomplete tasks first, then completed tasks; each group sorted by creation date.
- Q: Can users edit a task's title after creation? → A: Yes — users can edit a task's title after creation.
- Q: What format should the API use for error responses? → A: Standard JSON error envelope: `{ errors: [{ field, message }] }` with appropriate HTTP status codes.
- Q: What is the retention policy for completed tasks? → A: Keep all completed tasks indefinitely; no automatic cleanup or archiving.

## Technical Constraints

- **TC-001**: Frontend MUST be built as a React single-page application (SPA).
- **TC-002**: Backend MUST be a Ruby on Rails API-only application.
- **TC-003**: Data persistence MUST use PostgreSQL as the relational database.
- **TC-004**: The full application stack MUST be orchestrated via Docker (docker-compose).

## Assumptions

- This is a single-user application; no multi-user collaboration or sharing features are required.
- No user authentication is needed since the app serves a single user.
- Tasks have a simple structure (title and completion status); advanced features like due dates, priorities, categories, or subtasks are out of scope for this feature.
- The application does not need offline support beyond basic data persistence.
- No notification or reminder system is required.
- Search and filtering capabilities are not in scope for this initial feature.
- Task titles are editable after creation; the same validation rules (non-empty, max 500 characters) apply to edits.
- Completed tasks are retained indefinitely; no automatic cleanup, archiving, or bulk-clear feature is in scope.
