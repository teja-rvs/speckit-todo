export interface Task {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  errors: ApiError[];
}
