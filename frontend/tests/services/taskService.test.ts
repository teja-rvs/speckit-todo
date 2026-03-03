const mockGet = jest.fn();
const mockPost = jest.fn();
const mockPatch = jest.fn();
const mockDelete = jest.fn();

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    create: jest.fn(() => ({
      get: mockGet,
      post: mockPost,
      patch: mockPatch,
      delete: mockDelete,
    })),
    isAxiosError: jest.fn(),
  },
}));

import axios from "axios";
import { taskService, extractApiErrors } from "../../src/services/taskService";

describe("taskService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("list", () => {
    it("returns an array of tasks", async () => {
      const tasks = [
        { id: 1, title: "Task 1", completed: false, created_at: "", updated_at: "" },
      ];
      mockGet.mockResolvedValue({ data: tasks });

      const result = await taskService.list();

      expect(mockGet).toHaveBeenCalledWith("/tasks");
      expect(result).toEqual(tasks);
    });
  });

  describe("create", () => {
    it("sends title wrapped in task object and returns the created task", async () => {
      const created = { id: 2, title: "New", completed: false, created_at: "", updated_at: "" };
      mockPost.mockResolvedValue({ data: created });

      const result = await taskService.create("New");

      expect(mockPost).toHaveBeenCalledWith("/tasks", { task: { title: "New" } });
      expect(result).toEqual(created);
    });
  });

  describe("update", () => {
    it("sends partial attributes and returns the updated task", async () => {
      const updated = { id: 1, title: "Task 1", completed: true, created_at: "", updated_at: "" };
      mockPatch.mockResolvedValue({ data: updated });

      const result = await taskService.update(1, { completed: true });

      expect(mockPatch).toHaveBeenCalledWith("/tasks/1", { task: { completed: true } });
      expect(result).toEqual(updated);
    });

    it("can update just the title", async () => {
      const updated = { id: 1, title: "Renamed", completed: false, created_at: "", updated_at: "" };
      mockPatch.mockResolvedValue({ data: updated });

      const result = await taskService.update(1, { title: "Renamed" });

      expect(mockPatch).toHaveBeenCalledWith("/tasks/1", { task: { title: "Renamed" } });
      expect(result).toEqual(updated);
    });
  });

  describe("delete", () => {
    it("sends delete request for the given id", async () => {
      mockDelete.mockResolvedValue({});

      await taskService.delete(5);

      expect(mockDelete).toHaveBeenCalledWith("/tasks/5");
    });
  });
});

describe("extractApiErrors", () => {
  it("extracts messages from API error response", () => {
    const error = {
      response: {
        data: {
          errors: [
            { field: "title", message: "can't be blank" },
            { field: "title", message: "is too short" },
          ],
        },
      },
    };
    (axios.isAxiosError as unknown as jest.Mock).mockReturnValue(true);

    const result = extractApiErrors(error);

    expect(result).toEqual(["can't be blank", "is too short"]);
  });

  it("returns default message for non-Axios errors", () => {
    (axios.isAxiosError as unknown as jest.Mock).mockReturnValue(false);

    const result = extractApiErrors(new Error("network failure"));

    expect(result).toEqual(["An unexpected error occurred"]);
  });

  it("returns default message when response has no errors array", () => {
    const error = {
      response: { data: { message: "Something broke" } },
    };
    (axios.isAxiosError as unknown as jest.Mock).mockReturnValue(true);

    const result = extractApiErrors(error);

    expect(result).toEqual(["An unexpected error occurred"]);
  });
});
