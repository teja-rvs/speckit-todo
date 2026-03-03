import { render } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { TaskForm } from "../../src/components/TaskForm";
import { TaskList } from "../../src/components/TaskList";
import { TaskItem } from "../../src/components/TaskItem";
import { EmptyState } from "../../src/components/EmptyState";
import { DeleteConfirmation } from "../../src/components/DeleteConfirmation";
import { Task } from "../../src/types/task";

expect.extend(toHaveNoViolations);

const mockTask: Task = {
  id: 1,
  title: "Buy groceries",
  completed: false,
  created_at: "2026-03-02T10:00:00.000Z",
  updated_at: "2026-03-02T10:00:00.000Z",
};

const noop = jest.fn();
const noopAsync = jest.fn().mockResolvedValue(undefined);

describe("Accessibility", () => {
  it("TaskForm has no accessibility violations", async () => {
    const { container } = render(<TaskForm onSubmit={noopAsync} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("TaskList with tasks has no accessibility violations", async () => {
    const { container } = render(
      <TaskList
        tasks={[mockTask]}
        onToggle={noop}
        onDelete={noop}
        onUpdateTitle={noopAsync}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("TaskItem has no accessibility violations", async () => {
    const { container } = render(
      <ul>
        <TaskItem
          task={mockTask}
          onToggle={noop}
          onDelete={noop}
          onUpdateTitle={noopAsync}
        />
      </ul>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("EmptyState has no accessibility violations", async () => {
    const { container } = render(<EmptyState />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("DeleteConfirmation has no accessibility violations", async () => {
    const { container } = render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={noop}
        onCancel={noop}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
