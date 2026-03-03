import { test, expect } from "@playwright/test";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("Performance Validation", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("SC-001: user can create a new task in under 10 seconds", async ({
    page,
  }) => {
    await waitForAppReady(page);

    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    const start = Date.now();
    await input.fill("Performance test task");
    await addButton.click();
    await expect(page.getByText("Performance test task")).toBeVisible();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(10_000);
  });

  test("SC-002: task list loads within 2 seconds", async ({
    page,
    request,
  }) => {
    for (let i = 0; i < 10; i++) {
      await createTaskViaApi(request, { title: `Perf task ${i + 1}` });
    }

    const start = Date.now();
    await page.goto("/");
    await page.waitForSelector(".task-item");
    const elapsed = Date.now() - start;

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(10);
    expect(elapsed).toBeLessThan(2000);
  });

  test("SC-004: user can delete a task in under 5 seconds including confirmation", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Delete timing task" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    const start = Date.now();
    await page.getByRole("button", { name: /Delete "Delete timing task"/ }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(page.getByText("Delete timing task")).not.toBeVisible();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(5000);
  });

  test("SC-007: visual feedback appears within 1 second of creating a task", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForSelector("h1");

    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    await input.fill("Feedback timing task");

    const start = Date.now();
    await addButton.click();
    await page.waitForSelector('[role="status"]');
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(1000);
  });

  test("SC-007: visual feedback appears within 1 second of toggling a task", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Toggle timing" });
    await page.goto("/");
    await page.waitForSelector(".task-item");

    const checkbox = page.getByRole("checkbox", { name: /Toggle timing/ });

    const start = Date.now();
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(1000);
  });
});
