import { render, screen } from "@testing-library/react";
import { EmptyState } from "../../src/components/EmptyState";

describe("EmptyState", () => {
  it('displays "No tasks yet" message', () => {
    render(<EmptyState />);
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
  });

  it("shows guidance to create first task", () => {
    render(<EmptyState />);
    expect(
      screen.getByText(/create your first task/i)
    ).toBeInTheDocument();
  });

  it("has a status role for accessibility", () => {
    render(<EmptyState />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
