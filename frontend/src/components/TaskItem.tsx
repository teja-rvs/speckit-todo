import { useState, KeyboardEvent } from "react";
import { Task } from "../types/task";
import { DeleteConfirmation } from "./DeleteConfirmation";

interface TaskItemProps {
  task: Task;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onUpdateTitle: (id: number, title: string) => Promise<void>;
}

export function TaskItem({
  task,
  onToggle,
  onDelete,
  onUpdateTitle,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const handleSaveEdit = async () => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError("Title is required");
      return;
    }
    if (trimmed.length > 500) {
      setEditError("Title must be 500 characters or less");
      return;
    }

    try {
      await onUpdateTitle(task.id, trimmed);
      setEditing(false);
      setEditError(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Failed to update task"
      );
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditTitle(task.title);
    setEditError(null);
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  return (
    <li
      className={`task-item ${task.completed ? "task-item-completed" : ""}`}
      aria-label={`Task: ${task.title}`}
    >
      <div className="task-item-content">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
          className="task-item-checkbox"
        />

        {editing ? (
          <div className="task-item-edit">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (editError) setEditError(null);
              }}
              onKeyDown={handleEditKeyDown}
              aria-label="Edit task title"
              aria-invalid={!!editError}
              className="task-item-edit-input"
              autoFocus
            />
            <button
              onClick={handleSaveEdit}
              className="task-item-btn task-item-btn-save"
              aria-label="Save changes"
            >
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className="task-item-btn task-item-btn-cancel"
              aria-label="Cancel editing"
            >
              Cancel
            </button>
            {editError && (
              <p className="task-item-edit-error" role="alert">
                {editError}
              </p>
            )}
          </div>
        ) : (
          <span
            className={`task-item-title ${task.completed ? "task-item-title-completed" : ""}`}
            onDoubleClick={() => setEditing(true)}
          >
            {task.title}
          </span>
        )}
      </div>

      {!editing && (
        <div className="task-item-actions">
          <button
            onClick={() => setEditing(true)}
            className="task-item-btn task-item-btn-edit"
            aria-label={`Edit "${task.title}"`}
          >
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="task-item-btn task-item-btn-delete"
            aria-label={`Delete "${task.title}"`}
          >
            Delete
          </button>
        </div>
      )}

      {showDeleteConfirm && (
        <DeleteConfirmation
          taskTitle={task.title}
          onConfirm={() => {
            onDelete(task.id);
            setShowDeleteConfirm(false);
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </li>
  );
}
