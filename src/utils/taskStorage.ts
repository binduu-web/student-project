import { Task, TaskPriority, TaskSortOption } from '../types/task';

const TASKS_STORAGE_KEY = 'studyplan_student_tasks_v1';
const INITIALIZED_STORAGE_KEY = 'studyplan_student_tasks_initialized_v1';

function formatLocalISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysToToday(days: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return formatLocalISODate(date);
}

export function getTodayISODate(): string {
  return addDaysToToday(0);
}

export function createStarterTasks(): Task[] {
  const now = new Date();
  return [
    {
      id: 'starter-calculus-problem-set',
      title: 'Calculus II: Integration Problem Set #4',
      description: 'Complete problems 1–18 in Section 7.3 (Trigonometric Substitution) and upload PDF to the course portal.',
      dueDate: addDaysToToday(1),
      priority: TaskPriority.High,
      completed: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
      completedAt: null,
    },
    {
      id: 'starter-biology-lab-report',
      title: 'Biology 101: Cell Osmosis Lab Draft',
      description: 'Summarize microscope observations, plot concentration graph, and proofread the hypothesis section.',
      dueDate: addDaysToToday(3),
      priority: TaskPriority.Medium,
      completed: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 12).toISOString(),
      completedAt: null,
    },
    {
      id: 'starter-history-reading',
      title: 'World History: Chapter 9 Reading Notes',
      description: 'Read pages 214–238 and prepare three discussion questions for Thursday seminar.',
      dueDate: addDaysToToday(6),
      priority: TaskPriority.Low,
      completed: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
      completedAt: null,
    },
    {
      id: 'starter-cs-git-setup',
      title: 'CS 105: Set up Git repository for group project',
      description: 'Initialize repository, add README instructions, and invite lab partners as collaborators.',
      dueDate: addDaysToToday(-1),
      priority: TaskPriority.Medium,
      completed: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString(),
      completedAt: new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString(),
    },
  ];
}

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    const initialized = window.localStorage.getItem(INITIALIZED_STORAGE_KEY);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(isValidTask);
      }
    }

    if (!initialized) {
      const starter = createStarterTasks();
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(starter));
      window.localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      return starter;
    }

    return [];
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    window.localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function isValidTask(item: unknown): item is Task {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.completed === 'boolean' &&
    (candidate.priority === TaskPriority.High ||
      candidate.priority === TaskPriority.Medium ||
      candidate.priority === TaskPriority.Low)
  );
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function parseLocalDate(dateString: string): Date | null {
  if (!dateString) return null;
  const parts = dateString.split('-');
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return null;
  const parsed = new Date(year, month - 1, day);
  parsed.setHours(0, 0, 0, 0);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export interface DueDateMeta {
  label: string;
  isOverdue: boolean;
  isDueSoon: boolean;
}

export function getDueDateMeta(dateString: string, completed: boolean): DueDateMeta {
  const parsed = parseLocalDate(dateString);
  if (!parsed) {
    return { label: 'No due date', isOverdue: false, isDueSoon: false };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const formatted = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: parsed.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });

  if (completed) {
    return { label: `Due ${formatted}`, isOverdue: false, isDueSoon: false };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: overdueDays === 1 ? `Overdue · Yesterday (${formatted})` : `Overdue · ${overdueDays}d ago (${formatted})`,
      isOverdue: true,
      isDueSoon: false,
    };
  }

  if (diffDays === 0) {
    return { label: `Due today (${formatted})`, isOverdue: false, isDueSoon: true };
  }

  if (diffDays === 1) {
    return { label: `Due tomorrow (${formatted})`, isOverdue: false, isDueSoon: true };
  }

  if (diffDays <= 3) {
    return { label: `Due in ${diffDays} days (${formatted})`, isOverdue: false, isDueSoon: true };
  }

  return { label: `Due ${formatted}`, isOverdue: false, isDueSoon: false };
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  [TaskPriority.High]: 0,
  [TaskPriority.Medium]: 1,
  [TaskPriority.Low]: 2,
};

export function sortTasks(tasks: Task[], sortBy: TaskSortOption): Task[] {
  return [...tasks].sort((a, b) => {
    if (sortBy === TaskSortOption.Priority) {
      const weightDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (weightDiff !== 0) return weightDiff;
      return compareDueDates(a.dueDate, b.dueDate);
    }

    if (sortBy === TaskSortOption.DueDate) {
      const dateDiff = compareDueDates(a.dueDate, b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function compareDueDates(dateA: string, dateB: string): number {
  if (!dateA && !dateB) return 0;
  if (!dateA) return 1;
  if (!dateB) return -1;
  return dateA.localeCompare(dateB);
}

export function getPriorityDisplay(priority: TaskPriority): {
  label: string;
  textClass: string;
  indicatorClass: string;
} {
  switch (priority) {
    case TaskPriority.High:
      return {
        label: 'High priority',
        textClass: 'text-red-700',
        indicatorClass: 'bg-red-600',
      };
    case TaskPriority.Medium:
      return {
        label: 'Medium priority',
        textClass: 'text-amber-700',
        indicatorClass: 'bg-amber-500',
      };
    case TaskPriority.Low:
      return {
        label: 'Low priority',
        textClass: 'text-emerald-700',
        indicatorClass: 'bg-emerald-600',
      };
  }
}
