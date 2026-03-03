import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  createTaskViaApi,
  deleteAllTasksViaApi,
  waitForAppReady,
} from "./helpers";

test.describe("E2E Accessibility (axe-core)", () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllTasksViaApi(request);
  });

  test("empty state has no accessibility violations", async ({
    page,
  }) => {
    await waitForAppReady(page);
    await expect(page.getByText("No tasks yet")).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("populated task list has no accessibility violations", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Accessible task 1" });
    await createTaskViaApi(request, { title: "Accessible task 2" });
    await waitForAppReady(page);

    await expect(page.getByText("Accessible task 1")).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("task form interaction has no accessibility violations", async ({
    page,
  }) => {
    await waitForAppReady(page);

    const input = page.getByPlaceholder("What do you need to do?");
    await input.focus();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("delete confirmation modal has no accessibility violations", async ({
    page,
    request,
  }) => {
    await createTaskViaApi(request, { title: "Accessible delete" });
    await waitForAppReady(page);

    const deleteButton = page.getByRole("button", {
      name: 'Delete "Accessible delete"',
    });
    await deleteButton.click();

    await expect(
      page.getByText('Are you sure you want to delete "Accessible delete"?')
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
