import { test, expect } from "@playwright/test";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("Edit Task Title (US5)", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("edit a task title via the edit button", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Original title" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Original title"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await expect(editInput).toBeFocused();
    await editInput.clear();
    await editInput.fill("Updated title");

    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByText("Task updated successfully")).toBeVisible();
    await expect(page.getByText("Updated title")).toBeVisible();
    await expect(page.getByText("Original title")).not.toBeVisible();
  });

  test("edit a task title via double-click", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Double click me" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByText("Double click me").dblclick();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await expect(editInput).toBeVisible();
    await editInput.clear();
    await editInput.fill("Double clicked edit");

    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByText("Task updated successfully")).toBeVisible();
    await expect(page.getByText("Double clicked edit")).toBeVisible();
  });

  test("cancel edit reverts to original title", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Keep this title" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Keep this title"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("Should be reverted");

    await page.getByRole("button", { name: "Cancel editing" }).click();

    await expect(page.getByText("Keep this title")).toBeVisible();
    await expect(page.getByText("Should be reverted")).not.toBeVisible();
  });

  test("cancel edit via Escape key", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Escape test" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Escape test"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("Should not save");
    await editInput.press("Escape");

    await expect(page.getByText("Escape test")).toBeVisible();
    await expect(page.getByText("Should not save")).not.toBeVisible();
  });

  test("save edit via Enter key", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Enter to save" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Enter to save"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("Saved with Enter");
    await editInput.press("Enter");

    await expect(page.getByText("Task updated successfully")).toBeVisible();
    await expect(page.getByText("Saved with Enter")).toBeVisible();
  });

  test("shows validation error for blank title", async ({ page, request }) => {
    await createTaskViaApi(request, { title: "Validate blank" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Validate blank"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();

    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByText("Title is required")).toBeVisible();
    await expect(page.getByText("Validate blank")).not.toBeVisible();
  });

  test("shows validation error for title exceeding 500 characters", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Too long test" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Too long test"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("x".repeat(501));

    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(
      page.getByText("Title must be 500 characters or less")
    ).toBeVisible();
  });

  test("edited title persists after page reload", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Persist check" });
    await waitForAppReady(page);
    await page.waitForSelector(".task-item");

    await page.getByRole("button", { name: 'Edit "Persist check"' }).click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("Persisted title");
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByText("Task updated successfully")).toBeVisible();

    await page.reload();
    await page.waitForSelector(".task-item");

    await expect(page.getByText("Persisted title")).toBeVisible();
    await expect(page.getByText("Persist check")).not.toBeVisible();
  });
});
