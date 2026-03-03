import axios from "axios";
import { Task, ApiErrorResponse } from "../types/task";

const API_URL =
  typeof window !== "undefined" && import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL
    : "http://localhost:3000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const taskService = {
  async list(): Promise<Task[]> {
    const response = await api.get<Task[]>("/tasks");
    return response.data;
  },

  async create(title: string): Promise<Task> {
    const response = await api.post<Task>("/tasks", { task: { title } });
    return response.data;
  },

  async update(
    id: number,
    attrs: Partial<Pick<Task, "title" | "completed">>
  ): Promise<Task> {
    const response = await api.patch<Task>(`/tasks/${id}`, { task: attrs });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};

export function extractApiErrors(error: unknown): string[] {
  if (axios.isAxiosError(error) && error.response?.data) {
    const data = error.response.data as ApiErrorResponse;
    if (data.errors && Array.isArray(data.errors)) {
      return data.errors.map((e) => e.message);
    }
  }
  return ["An unexpected error occurred"];
}
