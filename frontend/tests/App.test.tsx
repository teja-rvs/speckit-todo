import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";
import { taskService, extractApiErrors } from "../src/services/taskService";
import { Task } from "../src/types/task";

jest.mock("../src/services/taskService", () => ({
  taskService: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  extractApiErrors: jest.fn(),
}));

const mockedService = taskService as jest.Mocked<typeof taskService>;
const mockedExtract = extractApiErrors as jest.MockedFunction<typeof extractApiErrors>;

const taskA: Task = {
  id: 1,
  title: "Task A",
  completed: false,
  created_at: "2026-03-02T10:00:00.000Z",
  updated_at: "2026-03-02T10:00:00.000Z",
};

const taskB: Task = {
  id: 2,
  title: "Task B",
  completed: true,
  created_at: "2026-03-02T09:00:00.000Z",
  updated_at: "2026-03-02T11:00:00.000Z",
};

describe("App", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedService.list.mockResolvedValue([taskA, taskB]);
    mockedExtract.mockReturnValue(["Something went wrong"]);
  });

  it("renders the heading and loads tasks on mount", async () => {
    render(<App />);

    expect(screen.getByText("Daily Activity Tracker")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Task A")).toBeInTheDocument();
      expect(screen.getByText("Task B")).toBeInTheDocument();
    });
    expect(mockedService.list).toHaveBeenCalledTimes(1);
  });

  it("shows error feedback when initial fetch fails", async () => {
    mockedService.list.mockRejectedValue(new Error("Network error"));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    });
  });

  it("creates a task and shows success feedback", async () => {
    const user = userEvent.setup();
    mockedService.create.mockResolvedValue({ ...taskA, id: 3, title: "New task" });

    render(<App />);
    await waitFor(() => expect(mockedService.list).toHaveBeenCalled());

    const input = screen.getByPlaceholderText("What do you need to do?");
    await user.type(input, "New task");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(mockedService.create).toHaveBeenCalledWith("New task");
    });
    await waitFor(() => {
      expect(screen.getByText("Task created successfully")).toBeInTheDocument();
    });
  });

  it("propagates create error to the form", async () => {
    const user = userEvent.setup();
    mockedService.create.mockRejectedValue(new Error("Validation failed"));

    render(<App />);
    await waitFor(() => expect(mockedService.list).toHaveBeenCalled());

    const input = screen.getByPlaceholderText("What do you need to do?");
    await user.type(input, "Bad task");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });
  });

  it("toggles a task and shows success feedback", async () => {
    const user = userEvent.setup();
    mockedService.update.mockResolvedValue({ ...taskA, completed: true });

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("checkbox", { name: /Task A/ }));

    await waitFor(() => {
      expect(mockedService.update).toHaveBeenCalledWith(1, { completed: true });
    });
    await waitFor(() => {
      expect(screen.getByText("Task marked as complete")).toBeInTheDocument();
    });
  });

  it("shows error feedback when toggle fails", async () => {
    const user = userEvent.setup();
    mockedService.update.mockRejectedValue(new Error("Toggle failed"));

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("checkbox", { name: /Task A/ }));

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    });
  });

  it("deletes a task and shows success feedback", async () => {
    const user = userEvent.setup();
    mockedService.delete.mockResolvedValue(undefined);

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /delete "Task A"/i }));
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(mockedService.delete).toHaveBeenCalledWith(1);
    });
    await waitFor(() => {
      expect(screen.getByText("Task deleted successfully")).toBeInTheDocument();
    });
  });

  it("shows error feedback when delete fails", async () => {
    const user = userEvent.setup();
    mockedService.delete.mockRejectedValue(new Error("Delete failed"));

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /delete "Task A"/i }));
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    });
  });

  it("updates a task title and shows success feedback", async () => {
    const user = userEvent.setup();
    mockedService.update.mockResolvedValue({ ...taskA, title: "Renamed" });

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /edit "Task A"/i }));

    const editInput = screen.getByRole("textbox", { name: /edit task title/i });
    await user.clear(editInput);
    await user.type(editInput, "Renamed");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(mockedService.update).toHaveBeenCalledWith(1, { title: "Renamed" });
    });
    await waitFor(() => {
      expect(screen.getByText("Task updated successfully")).toBeInTheDocument();
    });
  });

  it("propagates title update error to the TaskItem", async () => {
    const user = userEvent.setup();
    mockedService.update.mockRejectedValue(new Error("Update failed"));

    render(<App />);
    await waitFor(() => expect(screen.getByText("Task A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /edit "Task A"/i }));

    const editInput = screen.getByRole("textbox", { name: /edit task title/i });
    await user.clear(editInput);
    await user.type(editInput, "Bad name");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });
  });

  it("shows empty state when no tasks exist", async () => {
    mockedService.list.mockResolvedValue([]);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("No tasks yet")).toBeInTheDocument();
    });
  });
});
