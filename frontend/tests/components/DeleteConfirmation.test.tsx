import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DeleteConfirmation } from "../../src/components/DeleteConfirmation";

describe("DeleteConfirmation", () => {
  const mockOnConfirm = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("displays the task title in confirmation message", () => {
    render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );
    expect(screen.getByText(/buy groceries/i)).toBeInTheDocument();
  });

  it("renders confirm and cancel buttons", () => {
    render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );
    expect(screen.getByRole("button", { name: /confirm delete/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel delete/i })).toBeInTheDocument();
  });

  it("calls onConfirm when confirm button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    await user.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it("calls onCancel when cancel button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    await user.click(screen.getByRole("button", { name: /cancel delete/i }));
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it("has alertdialog role for accessibility", () => {
    render(
      <DeleteConfirmation
        taskTitle="Buy groceries"
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });
});
