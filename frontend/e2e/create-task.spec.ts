import { test, expect } from "@playwright/test";
import { deleteAllTasksViaApi, waitForAppReady } from "./helpers";

test.describe("US1: Create a Task", () => {
  test.beforeEach(async ({ page, request }) => {
    await deleteAllTasksViaApi(request);
    await waitForAppReady(page);
  });

  test("creates a task with a title and displays it as incomplete", async ({
    page,
  }) => {
    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    await input.fill("Buy groceries");
    await addButton.click();

    await expect(page.getByText("Task created successfully")).toBeVisible();
    await expect(page.getByText("Buy groceries")).toBeVisible();

    const checkbox = page.getByRole("checkbox", {
      name: /Buy groceries/,
    });
    await expect(checkbox).not.toBeChecked();
    await expect(input).toHaveValue("");
  });

  test("creates multiple tasks and all appear in the list", async ({
    page,
  }) => {
    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    await input.fill("First task");
    await addButton.click();
    await expect(page.getByText("First task")).toBeVisible();

    await input.fill("Second task");
    await addButton.click();
    await expect(page.getByText("Second task")).toBeVisible();

    await input.fill("Third task");
    await addButton.click();
    await expect(page.getByText("Third task")).toBeVisible();

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(3);
  });

  test("shows validation error when submitting empty title", async ({
    page,
  }) => {
    const addButton = page.getByRole("button", { name: "Add task" });
    await addButton.click();

    await expect(page.getByText("Title is required")).toBeVisible();
    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(0);
  });

  test("shows validation error for title exceeding 500 characters", async ({
    page,
  }) => {
    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    // Bypass the HTML maxLength attribute so the JS validation path is exercised
    await input.evaluate((el: HTMLInputElement) => {
      el.removeAttribute("maxlength");
    });

    const longTitle = "a".repeat(501);
    await input.fill(longTitle);
    await addButton.click();

    await expect(
      page.getByText("Title must be 500 characters or less")
    ).toBeVisible();
  });

  test("clears the input after successful task creation", async ({ page }) => {
    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    await input.fill("Test task");
    await addButton.click();

    await expect(page.getByText("Test task")).toBeVisible();
    await expect(input).toHaveValue("");
  });

  test("can submit a task by pressing Enter", async ({ page }) => {
    const input = page.getByPlaceholder("What do you need to do?");

    await input.fill("Keyboard task");
    await input.press("Enter");

    await expect(page.getByText("Keyboard task")).toBeVisible();
  });

  test("handles 10 rapid consecutive task creations without data loss", async ({
    page,
  }) => {
    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });
    const taskCount = 10;

    for (let i = 1; i <= taskCount; i++) {
      await input.fill(`Rapid task ${i}`);
      await addButton.click();
      await expect(page.getByText(`Rapid task ${i}`)).toBeVisible();
    }

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(taskCount);

    for (let i = 1; i <= taskCount; i++) {
      await expect(page.getByText(`Rapid task ${i}`, { exact: true })).toBeVisible();
    }
  });
});
