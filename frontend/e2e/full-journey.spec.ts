import { test, expect } from "@playwright/test";
import { deleteAllTasksViaApi, waitForAppReady } from "./helpers";

test.describe("Full User Journey", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("create 3 tasks, view list, toggle one complete, edit one title, delete one, verify final state", async ({
    page,
  }) => {
    await waitForAppReady(page);

    const input = page.getByPlaceholder("What do you need to do?");
    const addButton = page.getByRole("button", { name: "Add task" });

    await input.fill("Morning run");
    await addButton.click();
    await expect(page.getByText("Task created successfully")).toBeVisible();

    await input.fill("Write report");
    await addButton.click();
    await expect(page.getByText("Write report")).toBeVisible();

    await input.fill("Team meeting");
    await addButton.click();
    await expect(page.getByText("Team meeting")).toBeVisible();

    let items = page.getByRole("listitem");
    await expect(items).toHaveCount(3);

    const toggleCheckbox = page.getByRole("checkbox", {
      name: /Write report/,
    });
    await toggleCheckbox.click();
    await expect(toggleCheckbox).toBeChecked();
    await expect(page.getByText("Task marked as complete")).toBeVisible();

    const editButton = page.getByRole("button", {
      name: 'Edit "Team meeting"',
    });
    await editButton.click();

    const editInput = page.getByRole("textbox", { name: "Edit task title" });
    await editInput.clear();
    await editInput.fill("Team standup");
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByText("Task updated successfully")).toBeVisible();
    await expect(page.getByText("Team standup")).toBeVisible();
    await expect(page.getByText("Team meeting")).not.toBeVisible();

    const deleteButton = page.getByRole("button", {
      name: 'Delete "Morning run"',
    });
    await deleteButton.click();

    const confirmButton = page.getByRole("button", { name: "Confirm delete" });
    await confirmButton.click();

    await expect(page.getByText("Task deleted successfully")).toBeVisible();
    await expect(page.getByText("Morning run")).not.toBeVisible();

    items = page.getByRole("listitem");
    await expect(items).toHaveCount(2);

    await expect(page.getByText("Team standup")).toBeVisible();
    await expect(page.getByText("Write report")).toBeVisible();

    const completedTitle = page.locator(".task-item-title-completed");
    await expect(completedTitle).toContainText("Write report");

    const incompleteTitle = page.locator(
      ".task-item-title:not(.task-item-title-completed)"
    );
    await expect(incompleteTitle).toContainText("Team standup");
  });
});
