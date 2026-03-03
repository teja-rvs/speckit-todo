import { useState, useEffect, useCallback } from "react";
import { Task } from "./types/task";
import { taskService, extractApiErrors } from "./services/taskService";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const clearFeedback = useCallback(() => {
    setTimeout(() => setFeedback(null), 3000);
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await taskService.list();
      setTasks(data);
    } catch (error) {
      const messages = extractApiErrors(error);
      setFeedback({ type: "error", message: messages.join(", ") });
      clearFeedback();
    } finally {
      setLoading(false);
    }
  }, [clearFeedback]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (title: string) => {
    try {
      await taskService.create(title);
      await fetchTasks();
      setFeedback({ type: "success", message: "Task created successfully" });
      clearFeedback();
    } catch (error) {
      const messages = extractApiErrors(error);
      throw new Error(messages.join(", "));
    }
  };

  const handleToggle = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    try {
      await taskService.update(id, { completed: !task.completed });
      await fetchTasks();
      setFeedback({
        type: "success",
        message: task.completed ? "Task marked as incomplete" : "Task marked as complete",
      });
      clearFeedback();
    } catch (error) {
      const messages = extractApiErrors(error);
      setFeedback({ type: "error", message: messages.join(", ") });
      clearFeedback();
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await taskService.delete(id);
      await fetchTasks();
      setFeedback({ type: "success", message: "Task deleted successfully" });
      clearFeedback();
    } catch (error) {
      const messages = extractApiErrors(error);
      setFeedback({ type: "error", message: messages.join(", ") });
      clearFeedback();
    }
  };

  const handleUpdateTitle = async (id: number, title: string) => {
    try {
      await taskService.update(id, { title });
      await fetchTasks();
      setFeedback({ type: "success", message: "Task updated successfully" });
      clearFeedback();
    } catch (error) {
      const messages = extractApiErrors(error);
      throw new Error(messages.join(", "));
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Daily Activity Tracker</h1>
      </header>
      <main className="app-main">
        {feedback && (
          <div
            className={`feedback feedback-${feedback.type}`}
            role="status"
            aria-live="polite"
          >
            {feedback.message}
          </div>
        )}
        <TaskForm onSubmit={handleCreate} />
        {loading ? (
          <p className="loading-message" role="status">
            Loading tasks…
          </p>
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onUpdateTitle={handleUpdateTitle}
          />
        )}
      </main>
    </div>
  );
}

export default App;
