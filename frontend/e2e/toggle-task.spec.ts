import { test, expect } from "@playwright/test";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("US3: Toggle Task Completion", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("marks an incomplete task as complete via checkbox", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Toggle me" });
    await waitForAppReady(page);

    const checkbox = page.getByRole("checkbox", { name: /Toggle me/ });
    await expect(checkbox).not.toBeChecked();

    await checkbox.click();

    await expect(checkbox).toBeChecked();
    await expect(page.getByText("Task marked as complete")).toBeVisible();

    const titleSpan = page.locator(".task-item-title-completed");
    await expect(titleSpan).toHaveText("Toggle me");
  });

  test("marks a completed task back to incomplete", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Toggle back" });
    await waitForAppReady(page);

    const checkbox = page.getByRole("checkbox", { name: /Toggle back/ });

    await checkbox.click();
    await expect(checkbox).toBeChecked();

    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
    await expect(page.getByText("Task marked as incomplete")).toBeVisible();
  });

  test("only toggles the targeted task, others remain unchanged", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Task A" });
    await createTaskViaApi(request, { title: "Task B" });
    await createTaskViaApi(request, { title: "Task C" });
    await waitForAppReady(page);

    const checkboxB = page.getByRole("checkbox", { name: /Task B/ });
    await checkboxB.click();
    await expect(checkboxB).toBeChecked();

    const checkboxA = page.getByRole("checkbox", { name: /Task A/ });
    const checkboxC = page.getByRole("checkbox", { name: /Task C/ });
    await expect(checkboxA).not.toBeChecked();
    await expect(checkboxC).not.toBeChecked();
  });
});
