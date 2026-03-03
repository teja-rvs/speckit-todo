import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskItem } from "../../src/components/TaskItem";
import { Task } from "../../src/types/task";

describe("TaskItem", () => {
  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnUpdateTitle = jest.fn().mockResolvedValue(undefined);

  const incompleteTask: Task = {
    id: 1,
    title: "Buy groceries",
    completed: false,
    created_at: "2026-03-02T10:00:00.000Z",
    updated_at: "2026-03-02T10:00:00.000Z",
  };

  const completedTask: Task = {
    id: 2,
    title: "Walk the dog",
    completed: true,
    created_at: "2026-03-02T09:00:00.000Z",
    updated_at: "2026-03-02T11:00:00.000Z",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("displays the task title", () => {
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
  });

  it("shows unchecked checkbox for incomplete task", () => {
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("shows checked checkbox for completed task", () => {
    render(
      <TaskItem
        task={completedTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("applies visual distinction for completed tasks", () => {
    render(
      <TaskItem
        task={completedTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );
    const title = screen.getByText("Walk the dog");
    expect(title.className).toContain("completed");
  });

  it("calls onToggle when checkbox is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    await user.click(screen.getByRole("checkbox"));
    expect(mockOnToggle).toHaveBeenCalledWith(1);
  });

  it("shows delete confirmation when delete button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    await user.click(screen.getByRole("button", { name: /delete "Buy groceries"/i }));
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });

  it("calls onDelete when deletion is confirmed", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    await user.click(screen.getByRole("button", { name: /delete "Buy groceries"/i }));
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it("hides delete confirmation when cancelled", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem
        task={incompleteTask}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdateTitle={mockOnUpdateTitle}
      />
    );

    await user.click(screen.getByRole("button", { name: /delete "Buy groceries"/i }));
    await user.click(screen.getByRole("button", { name: /cancel delete/i }));
    expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument();
  });

  describe("inline editing", () => {
    it("enters edit mode when Edit button is clicked", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));

      expect(screen.getByRole("textbox", { name: /edit task title/i })).toHaveValue("Buy groceries");
      expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /cancel editing/i })).toBeInTheDocument();
    });

    it("enters edit mode on double-click of the title", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.dblClick(screen.getByText("Buy groceries"));

      expect(screen.getByRole("textbox", { name: /edit task title/i })).toBeInTheDocument();
    });

    it("saves edited title on Save click", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.type(input, "Updated title");
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      expect(mockOnUpdateTitle).toHaveBeenCalledWith(1, "Updated title");
    });

    it("saves edited title on Enter key", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.type(input, "Enter title");
      await user.keyboard("{Enter}");

      expect(mockOnUpdateTitle).toHaveBeenCalledWith(1, "Enter title");
    });

    it("cancels editing on Cancel click and reverts title", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.type(input, "Temporary");
      await user.click(screen.getByRole("button", { name: /cancel editing/i }));

      expect(screen.getByText("Buy groceries")).toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: /edit task title/i })).not.toBeInTheDocument();
      expect(mockOnUpdateTitle).not.toHaveBeenCalled();
    });

    it("cancels editing on Escape key", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      await user.keyboard("{Escape}");

      expect(screen.getByText("Buy groceries")).toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: /edit task title/i })).not.toBeInTheDocument();
    });

    it("shows validation error for empty title", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
      expect(mockOnUpdateTitle).not.toHaveBeenCalled();
    });

    it("clears validation error when user types", async () => {
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      expect(screen.getByRole("alert")).toBeInTheDocument();

      await user.type(input, "F");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows error when onUpdateTitle rejects", async () => {
      mockOnUpdateTitle.mockRejectedValueOnce(new Error("Server error"));
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      const input = screen.getByRole("textbox", { name: /edit task title/i });
      await user.clear(input);
      await user.type(input, "Valid title");
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      await screen.findByRole("alert");
      expect(screen.getByRole("alert")).toHaveTextContent("Server error");
    });

    it("shows generic error when onUpdateTitle rejects with non-Error", async () => {
      mockOnUpdateTitle.mockRejectedValueOnce("string error");
      const user = userEvent.setup();
      render(
        <TaskItem
          task={incompleteTask}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onUpdateTitle={mockOnUpdateTitle}
        />
      );

      await user.click(screen.getByRole("button", { name: /edit "Buy groceries"/i }));
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      await screen.findByRole("alert");
      expect(screen.getByRole("alert")).toHaveTextContent("Failed to update task");
    });
  });
});
