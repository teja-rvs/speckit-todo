import { type Page, type APIRequestContext } from "@playwright/test";

const API_URL = process.env.E2E_API_URL || "http://localhost:3000/api/v1";

interface TaskPayload {
  title: string;
  completed?: boolean;
}

interface Task {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export async function createTaskViaApi(
  request: APIRequestContext,
  payload: TaskPayload
): Promise<Task> {
  const response = await request.post(`${API_URL}/tasks`, {
    data: { task: payload },
  });
  return response.json();
}

export async function deleteAllTasksViaApi(
  request: APIRequestContext
): Promise<void> {
  const response = await request.get(`${API_URL}/tasks`);
  const tasks: Task[] = await response.json();
  for (const task of tasks) {
    await request.delete(`${API_URL}/tasks/${task.id}`);
  }
}

export async function toggleTaskViaApi(
  request: APIRequestContext,
  id: number,
  completed: boolean
): Promise<Task> {
  const response = await request.patch(`${API_URL}/tasks/${id}`, {
    data: { task: { completed } },
  });
  return response.json();
}

export async function waitForAppReady(page: Page): Promise<void> {
  await page.goto("/");
  await page.waitForSelector("h1");
}
