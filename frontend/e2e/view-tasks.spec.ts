import { test, expect } from "@playwright/test";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  toggleTaskViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("US2: View Tasks", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("displays all tasks with correct titles and statuses", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Buy groceries" });
    await createTaskViaApi(request, { title: "Walk the dog" });
    await createTaskViaApi(request, { title: "Read a book" });

    await waitForAppReady(page);

    await expect(page.getByText("Buy groceries")).toBeVisible();
    await expect(page.getByText("Walk the dog")).toBeVisible();
    await expect(page.getByText("Read a book")).toBeVisible();

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(3);
  });

  test("orders tasks with incomplete first, then completed", async ({
    page,
    request,
  }) => {
    const task1 = await createTaskViaApi(request, { title: "Incomplete task" });
    await createTaskViaApi(request, { title: "Another incomplete" });
    await toggleTaskViaApi(request, task1.id, true);

    await waitForAppReady(page);

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(2);

    const firstItem = items.nth(0);
    await expect(firstItem).toContainText("Another incomplete");

    const secondItem = items.nth(1);
    await expect(secondItem).toContainText("Incomplete task");
  });

  test("shows empty state message when no tasks exist", async ({ page }) => {
    await waitForAppReady(page);

    await expect(page.getByText("No tasks yet")).toBeVisible();
    await expect(
      page.getByText("Create your first task using the form above")
    ).toBeVisible();
  });

  test("visually distinguishes completed from incomplete tasks", async ({
    page,
    request,
  }) => {
    const task = await createTaskViaApi(request, {
      title: "Completed item",
    });
    await toggleTaskViaApi(request, task.id, true);
    await createTaskViaApi(request, { title: "Incomplete item" });

    await waitForAppReady(page);

    const completedTitle = page.locator(".task-item-title-completed");
    await expect(completedTitle).toHaveText("Completed item");
    await expect(completedTitle).toHaveCSS("text-decoration-line", "line-through");

    const incompleteTitle = page.locator(
      ".task-item-title:not(.task-item-title-completed)"
    );
    await expect(incompleteTitle).toHaveText("Incomplete item");
  });
});
