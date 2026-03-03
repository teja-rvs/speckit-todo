import { render, screen } from "@testing-library/react";
import { TaskList } from "../../src/components/TaskList";
import { Task } from "../../src/types/task";

describe("TaskList", () => {
  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnUpdateTitle = jest.fn();

  const tasks: Task[] = [
    {
      id: 1,
      title: "Incomplete task",
      completed: false,
      created_at: "2026-03-02T10:00:00.000Z",
      updated_at: "2026-03-02T10:00:00.000Z",
    },
    {
      id: 2,
      title: "Completed task",
      completed: true,
      created_at: "2026-03-02T09:00:00.000Z",
      updated_at: "2026-03-02T11:00:00.000Z",
    },
  ];

  it("renders all tasks in order", () => {
    render(
      <TaskList
        tasks={tasks}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(screen.getByText("Incomplete task")).toBeInTheDocument();
    expect(screen.getByText("Completed task")).toBeInTheDocument();
  });

  it("shows empty state when no tasks", () => {
    render(
      <TaskList
        tasks={[]}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
  });
});
