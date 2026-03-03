import { useState, FormEvent } from "react";

interface TaskFormProps {
  onSubmit: (title: string) => Promise<void>;
}

export function TaskForm({ onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setError("Title is required");
      return;
    }

    if (trimmed.length > 500) {
      setError("Title must be 500 characters or less");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(trimmed);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="task-form" aria-label="Create task">
      <div className="task-form-input-group">
        <label htmlFor="task-title" className="sr-only">
          Task title
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          placeholder="What do you need to do?"
          maxLength={500}
          aria-invalid={!!error}
          aria-describedby={error ? "task-title-error" : undefined}
          disabled={submitting}
          className="task-form-input"
        />
        <button
          type="submit"
          disabled={submitting}
          className="task-form-button"
          aria-label="Add task"
        >
          {submitting ? "Adding..." : "Add Task"}
        </button>
      </div>
      {error && (
        <p id="task-title-error" className="task-form-error" role="alert">
          {error}
        </p>
      )}
      <p className="task-form-char-count" aria-live="polite">
        {title.length}/500
      </p>
    </form>
  );
}
