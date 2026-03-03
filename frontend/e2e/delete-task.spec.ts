import { test, expect } from "@playwright/test";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("US4: Delete a Task", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("deletes a task after confirmation and removes it from the list", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Delete me" });
    await waitForAppReady(page);

    await expect(page.getByText("Delete me")).toBeVisible();

    const deleteButton = page.getByRole("button", {
      name: 'Delete "Delete me"',
    });
    await deleteButton.click();

    await expect(
      page.getByText('Are you sure you want to delete "Delete me"?')
    ).toBeVisible();

    const confirmButton = page.getByRole("button", { name: "Confirm delete" });
    await confirmButton.click();

    await expect(page.getByText("Task deleted successfully")).toBeVisible();
    await expect(page.getByText("Delete me")).not.toBeVisible();
    await expect(page.getByText("No tasks yet")).toBeVisible();
  });

  test("cancels deletion and preserves the task", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Keep me" });
    await waitForAppReady(page);

    const deleteButton = page.getByRole("button", {
      name: 'Delete "Keep me"',
    });
    await deleteButton.click();

    await expect(
      page.getByText('Are you sure you want to delete "Keep me"?')
    ).toBeVisible();

    const cancelButton = page.getByRole("button", { name: "Cancel delete" });
    await cancelButton.click();

    await expect(
      page.getByText("Are you sure you want to delete")
    ).not.toBeVisible();
    await expect(page.getByText("Keep me")).toBeVisible();

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(1);
  });

  test("deletes only the targeted task; others remain", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Task Alpha" });
    await createTaskViaApi(request, { title: "Task Beta" });
    await createTaskViaApi(request, { title: "Task Gamma" });
    await waitForAppReady(page);

    const deleteButton = page.getByRole("button", {
      name: 'Delete "Task Beta"',
    });
    await deleteButton.click();

    const confirmButton = page.getByRole("button", { name: "Confirm delete" });
    await confirmButton.click();

    await expect(page.getByText("Task deleted successfully")).toBeVisible();
    await expect(page.getByText("Task Beta")).not.toBeVisible();
    await expect(page.getByText("Task Alpha")).toBeVisible();
    await expect(page.getByText("Task Gamma")).toBeVisible();

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(2);
  });

  test("handles gracefully when task was already deleted in another session", async ({
    page,
    request,
  }) => {
    const task = await createTaskViaApi(request, {
      title: "Concurrent delete",
    });
    await waitForAppReady(page);
    await expect(page.getByText("Concurrent delete")).toBeVisible();

    await request.delete(
      `${process.env.E2E_API_URL || "http://localhost:3000/api/v1"}/tasks/${task.id}`
    );

    await page
      .getByRole("button", { name: 'Delete "Concurrent delete"' })
      .click();
    await page.getByRole("button", { name: "Confirm delete" }).click();

    await expect(page.getByText("Task not found")).toBeVisible();
  });
});
