export enum TaskPriority {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

export enum TaskViewFilter {
  All = 'all',
  Pending = 'pending',
  Completed = 'completed',
}

export enum TaskSortOption {
  DueDate = 'dueDate',
  Priority = 'priority',
  Newest = 'newest',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD or empty string
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface TaskFormValues {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
}
