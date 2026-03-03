# API Contract: Daily Activity Tracker (ToDo App)

**Branch**: `001-todo-app` | **Date**: 2026-03-02
**Base URL**: `http://localhost:3000/api/v1`

## Overview

RESTful JSON API for managing tasks. Single resource (`tasks`) with standard CRUD operations. All responses use `Content-Type: application/json`.

## Error Envelope (FR-016)

All error responses follow this format:

```json
{
  "errors": [
    {
      "field": "title",
      "message": "can't be blank"
    }
  ]
}
```

- `field`: The attribute that failed validation (or `"base"` for general errors).
- `message`: Human-readable error description.

---

## Endpoints

### 1. List Tasks

**`GET /api/v1/tasks`**

Returns all tasks ordered by: incomplete first, then completed; each group sorted by creation date ascending (FR-005).

**Request**: No body or query parameters.

**Response `200 OK`**:

```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "created_at": "2026-03-02T10:00:00.000Z",
    "updated_at": "2026-03-02T10:00:00.000Z"
  },
  {
    "id": 2,
    "title": "Walk the dog",
    "completed": true,
    "created_at": "2026-03-02T09:00:00.000Z",
    "updated_at": "2026-03-02T11:00:00.000Z"
  }
]
```

**Empty list response `200 OK`**:

```json
[]
```

---

### 2. Create Task

**`POST /api/v1/tasks`**

Creates a new task with the given title. The task is automatically assigned `completed: false` and the current timestamp as `created_at` (FR-001, FR-003, FR-004).

**Request body**:

```json
{
  "task": {
    "title": "Buy groceries"
  }
}
```

**Response `201 Created`**:

```json
{
  "id": 3,
  "title": "Buy groceries",
  "completed": false,
  "created_at": "2026-03-02T12:00:00.000Z",
  "updated_at": "2026-03-02T12:00:00.000Z"
}
```

**Response `422 Unprocessable Entity`** (blank title — FR-002):

```json
{
  "errors": [
    {
      "field": "title",
      "message": "can't be blank"
    }
  ]
}
```

**Response `422 Unprocessable Entity`** (title too long — FR-013):

```json
{
  "errors": [
    {
      "field": "title",
      "message": "is too long (maximum is 500 characters)"
    }
  ]
}
```

---

### 3. Show Task

**`GET /api/v1/tasks/:id`**

Returns a single task by ID.

**Response `200 OK`**:

```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false,
  "created_at": "2026-03-02T10:00:00.000Z",
  "updated_at": "2026-03-02T10:00:00.000Z"
}
```

**Response `404 Not Found`**:

```json
{
  "errors": [
    {
      "field": "base",
      "message": "Task not found"
    }
  ]
}
```

---

### 4. Update Task

**`PATCH /api/v1/tasks/:id`**

Updates a task's title and/or completion status. Supports partial updates (FR-008, FR-009, FR-015).

**Request body (toggle completion)**:

```json
{
  "task": {
    "completed": true
  }
}
```

**Request body (edit title)**:

```json
{
  "task": {
    "title": "Buy organic groceries"
  }
}
```

**Request body (both)**:

```json
{
  "task": {
    "title": "Buy organic groceries",
    "completed": true
  }
}
```

**Response `200 OK`**:

```json
{
  "id": 1,
  "title": "Buy organic groceries",
  "completed": true,
  "created_at": "2026-03-02T10:00:00.000Z",
  "updated_at": "2026-03-02T14:00:00.000Z"
}
```

**Response `422 Unprocessable Entity`** (validation failure):

```json
{
  "errors": [
    {
      "field": "title",
      "message": "can't be blank"
    }
  ]
}
```

**Response `404 Not Found`**:

```json
{
  "errors": [
    {
      "field": "base",
      "message": "Task not found"
    }
  ]
}
```

---

### 5. Delete Task

**`DELETE /api/v1/tasks/:id`**

Permanently deletes a task (FR-010). Confirmation is handled client-side (FR-011).

**Request**: No body.

**Response `204 No Content`**: Empty body.

**Response `404 Not Found`**:

```json
{
  "errors": [
    {
      "field": "base",
      "message": "Task not found"
    }
  ]
}
```

---

## Summary Table

| Method | Endpoint | Description | Success | Error Codes |
|--------|----------|-------------|---------|-------------|
| `GET` | `/api/v1/tasks` | List all tasks | `200` | — |
| `POST` | `/api/v1/tasks` | Create a task | `201` | `422` |
| `GET` | `/api/v1/tasks/:id` | Show a task | `200` | `404` |
| `PATCH` | `/api/v1/tasks/:id` | Update a task | `200` | `404`, `422` |
| `DELETE` | `/api/v1/tasks/:id` | Delete a task | `204` | `404` |

## TypeScript Interface (Frontend)

```typescript
interface Task {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiError {
  field: string;
  message: string;
}

interface ApiErrorResponse {
  errors: ApiError[];
}
```
