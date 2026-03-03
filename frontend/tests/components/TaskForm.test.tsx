import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "../../src/components/TaskForm";

describe("TaskForm", () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockReset();
    mockOnSubmit.mockResolvedValue(undefined);
  });

  it("renders an input and submit button", () => {
    render(<TaskForm onSubmit={mockOnSubmit} />);
    expect(screen.getByPlaceholderText("What do you need to do?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add task/i })).toBeInTheDocument();
  });

  it("submits a valid title", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByPlaceholderText("What do you need to do?"), "Buy groceries");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith("Buy groceries");
    });
  });

  it("shows validation error for empty title", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    await user.click(screen.getByRole("button", { name: /add task/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("clears input on successful submission", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    const input = screen.getByPlaceholderText("What do you need to do?");
    await user.type(input, "Buy groceries");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(input).toHaveValue("");
    });
  });

  it("shows character count", () => {
    render(<TaskForm onSubmit={mockOnSubmit} />);
    expect(screen.getByText("0/500")).toBeInTheDocument();
  });

  it("displays error when submission fails", async () => {
    mockOnSubmit.mockRejectedValue(new Error("Server error"));
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByPlaceholderText("What do you need to do?"), "Test task");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Server error");
    });
  });

  it("displays generic error when submission fails with non-Error", async () => {
    mockOnSubmit.mockRejectedValue("unknown");
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByPlaceholderText("What do you need to do?"), "Test task");
    await user.click(screen.getByRole("button", { name: /add task/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Failed to create task");
    });
  });

  it("shows validation error for title exceeding 500 characters", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    const input = screen.getByPlaceholderText("What do you need to do?");
    // Bypass the maxLength attribute to test JS validation
    input.removeAttribute("maxlength");
    await user.type(input, "a".repeat(501));
    await user.click(screen.getByRole("button", { name: /add task/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Title must be 500 characters or less");
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("clears error when user types after validation failure", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={mockOnSubmit} />);

    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("What do you need to do?"), "a");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
