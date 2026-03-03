# Data Model: Daily Activity Tracker (ToDo App)

**Branch**: `001-todo-app` | **Date**: 2026-03-02

## Entities

### Task

Represents a single daily activity the user wants to track.

**Source**: Spec Key Entities section, FR-001 through FR-015

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `bigint` | PRIMARY KEY, auto-increment | — | Rails default primary key |
| `title` | `varchar(500)` | NOT NULL, CHECK(length > 0) | — | User-provided; max 500 chars (FR-013) |
| `completed` | `boolean` | NOT NULL | `false` | Tracks completion status (FR-003, FR-008, FR-009) |
| `created_at` | `timestamp with time zone` | NOT NULL | `CURRENT_TIMESTAMP` | Rails auto-managed (FR-004) |
| `updated_at` | `timestamp with time zone` | NOT NULL | `CURRENT_TIMESTAMP` | Rails auto-managed; tracks last modification |

### Indexes

| Index | Columns | Type | Rationale |
|-------|---------|------|-----------|
| `tasks_pkey` | `id` | PRIMARY KEY (unique, B-tree) | Default lookup by ID |
| `index_tasks_on_completed_and_created_at` | `completed, created_at` | B-tree composite | Supports FR-005 ordering: incomplete first, then completed, each group sorted by creation date |

## Validation Rules

All validations are enforced at **both** the database level (constraints) and application level (ActiveRecord validations), per Constitution Principle VII (Security by Default) and Principle X (Relational Data Persistence).

| Rule | DB Constraint | ActiveRecord Validation | Spec Reference |
|------|---------------|------------------------|----------------|
| Title is required | `NOT NULL` + `CHECK(length(title) > 0)` | `validates :title, presence: true` | FR-002 |
| Title max length | `varchar(500)` | `validates :title, length: { maximum: 500 }` | FR-013 |
| Completed has default | `DEFAULT false` | `after_initialize { self.completed = false if completed.nil? }` | FR-003 |
| Completed is boolean | `NOT NULL` on boolean column | `validates :completed, inclusion: { in: [true, false] }` | FR-008, FR-009 |

## State Transitions

The Task entity has a simple two-state lifecycle:

```text
┌──────────┐    mark complete     ┌───────────┐
│          │ ──────────────────►  │           │
│ Incomplete│                     │ Completed  │
│          │ ◄──────────────────  │           │
└──────────┘    mark incomplete   └───────────┘
```

- **Create** → Enters `Incomplete` state (FR-003)
- **Toggle** → Moves between `Incomplete` ↔ `Completed` (FR-008, FR-009)
- **Delete** → Removed from either state (FR-010)
- **Edit** → Title can be changed in either state (FR-015); state is unaffected

## Relationships

None. The application has a single entity with no foreign-key relationships. The single-user assumption (spec Assumptions) eliminates the need for a User entity or ownership association.

## Migration

Rails migration for the `tasks` table:

```ruby
class CreateTasks < ActiveRecord::Migration[7.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false, limit: 500
      t.boolean :completed, null: false, default: false

      t.timestamps
    end

    add_index :tasks, [:completed, :created_at], name: 'index_tasks_on_completed_and_created_at'

    reversible do |dir|
      dir.up do
        execute <<-SQL
          ALTER TABLE tasks ADD CONSTRAINT chk_tasks_title_not_empty CHECK (length(title) > 0);
        SQL
      end
      dir.down do
        execute <<-SQL
          ALTER TABLE tasks DROP CONSTRAINT IF EXISTS chk_tasks_title_not_empty;
        SQL
      end
    end
  end
end
```

## Query Patterns

| Operation | Query Pattern | Spec Reference |
|-----------|--------------|----------------|
| List all tasks | `Task.order(completed: :asc, created_at: :asc)` | FR-005 |
| Create task | `Task.create!(title: params[:title])` | FR-001 |
| Update task (toggle) | `task.update!(completed: !task.completed)` | FR-008, FR-009 |
| Update task (edit title) | `task.update!(title: params[:title])` | FR-015 |
| Delete task | `task.destroy!` | FR-010 |
| Find task by ID | `Task.find(params[:id])` | Used by update/delete operations |
