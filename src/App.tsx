import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Menu, Plus, Search, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { TaskSection } from './components/TaskSection';
import {
  Task,
  TaskFormValues,
  TaskPriority,
  TaskSortOption,
  TaskViewFilter,
} from './types/task';
import {
  createStarterTasks,
  generateTaskId,
  loadTasksFromStorage,
  saveTasksToStorage,
  sortTasks,
} from './utils/taskStorage';

interface UndoState {
  message: string;
  previousTasks: Task[];
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [activeView, setActiveView] = useState<TaskViewFilter>(TaskViewFilter.All);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSortOption>(TaskSortOption.DueDate);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const showUndoToast = (message: string, previousTasks: Task[]) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState({ message, previousTasks });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleUndo = () => {
    if (!undoState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setTasks(undoState.previousTasks);
    setUndoState(null);
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = (values: TaskFormValues) => {
    if (editingTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                title: values.title,
                description: values.description,
                dueDate: values.dueDate,
                priority: values.priority,
              }
            : task
        )
      );
    } else {
      const newTask: Task = {
        id: generateTaskId(),
        title: values.title,
        description: values.description,
        dueDate: values.dueDate,
        priority: values.priority,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    handleCloseModal();
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    const previousTasks = tasks;
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    showUndoToast(`Deleted "${target.title}"`, previousTasks);
  };

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;
    const previousTasks = tasks;
    setTasks((prev) => prev.filter((task) => !task.completed));
    showUndoToast(
      `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`,
      previousTasks
    );
  };

  const handleResetSamples = () => {
    setTasks(createStarterTasks());
  };

  const counts = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let highPending = 0;

    for (const task of tasks) {
      if (task.completed) {
        completed += 1;
      } else {
        pending += 1;
        if (task.priority === TaskPriority.High) highPending += 1;
      }
      if (task.priority === TaskPriority.High) high += 1;
      if (task.priority === TaskPriority.Medium) medium += 1;
      if (task.priority === TaskPriority.Low) low += 1;
    }

    return {
      all: tasks.length,
      pending,
      completed,
      high,
      medium,
      low,
      highPending,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (!query) return true;
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    });
    return sortTasks(filtered, sortBy);
  }, [tasks, priorityFilter, searchQuery, sortBy]);

  const pendingTasks = useMemo(
    () => filteredTasks.filter((task) => !task.completed),
    [filteredTasks]
  );

  const completedTasks = useMemo(
    () => filteredTasks.filter((task) => task.completed),
    [filteredTasks]
  );

  const hasActiveFilters = searchQuery.trim().length > 0 || priorityFilter !== 'all';

  const viewTitle =
    activeView === TaskViewFilter.Pending
      ? 'Pending Tasks'
      : activeView === TaskViewFilter.Completed
        ? 'Completed Tasks'
        : 'All Tasks';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        priorityFilter={priorityFilter}
        counts={counts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectView={setActiveView}
        onSelectPriority={setPriorityFilter}
        onClearCompleted={handleClearCompleted}
        onResetSamples={handleResetSamples}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="hidden text-slate-400 sm:inline whitespace-nowrap">
                  Dashboard
                </span>
                <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                  /
                </span>
                <h1 className="truncate font-display text-lg font-semibold text-slate-900">
                  {viewTitle}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-6 sm:px-8 sm:py-8">
          <section
            aria-label="Task summary"
            className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            <div className="px-5 py-4">
              <p className="text-xs font-medium text-slate-500">Total tasks</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {counts.all}
              </p>
            </div>

            <div className="border-l border-slate-200 px-5 py-4 sm:border-l-0">
              <p className="text-xs font-medium text-slate-500">Pending</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-blue-600 tabular-nums">
                {counts.pending}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium text-slate-500">Completed</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {counts.completed}
              </p>
            </div>

            <div className="border-l border-slate-200 px-5 py-4 sm:border-l-0">
              <p className="text-xs font-medium text-slate-500">High priority due</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-red-700 tabular-nums">
                {counts.highPending}
              </p>
            </div>
          </section>

          <section aria-label="Search and filter controls" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by title or description..."
                aria-label="Search tasks"
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 lg:hidden">
                {(
                  [
                    { id: TaskViewFilter.All, label: 'All' },
                    { id: TaskViewFilter.Pending, label: 'Pending' },
                    { id: TaskViewFilter.Completed, label: 'Done' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveView(tab.id)}
                    className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeView === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
                <select
                  aria-label="Sort tasks by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
                  className="min-h-[42px] rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-8 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value={TaskSortOption.DueDate}>Sort: Due date</option>
                  <option value={TaskSortOption.Priority}>Sort: Priority</option>
                  <option value={TaskSortOption.Newest}>Sort: Newest added</option>
                </select>
              </div>
            </div>
          </section>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs text-slate-600">
              <span>
                Showing{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {filteredTasks.length}
                </strong>{' '}
                matching {filteredTasks.length === 1 ? 'task' : 'tasks'}
                {priorityFilter !== 'all' ? ` · ${priorityFilter} priority` : ''}
                {searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPriorityFilter('all');
                }}
                className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}

          <div className="space-y-8">
            {(activeView === TaskViewFilter.All || activeView === TaskViewFilter.Pending) && (
              <TaskSection
                title="Pending Tasks"
                subtitle="Assignments and study items to finish"
                tasks={pendingTasks}
                emptyTitle={
                  hasActiveFilters
                    ? 'No matching pending tasks'
                    : 'All caught up!'
                }
                emptyDescription={
                  hasActiveFilters
                    ? 'Try clearing your search or priority filter to see other pending tasks.'
                    : 'You have no pending tasks right now. Add a new assignment or study goal to stay organized.'
                }
                onToggleComplete={handleToggleComplete}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onAddNew={!hasActiveFilters ? handleOpenCreateModal : undefined}
                headerAction={
                  pendingTasks.length > 0 ? (
                    <button
                      type="button"
                      onClick={handleOpenCreateModal}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add task</span>
                    </button>
                  ) : undefined
                }
              />
            )}

            {(activeView === TaskViewFilter.All || activeView === TaskViewFilter.Completed) && (
              <TaskSection
                title="Completed Tasks"
                subtitle="Finished coursework and checked-off items"
                tasks={completedTasks}
                emptyTitle={
                  hasActiveFilters
                    ? 'No matching completed tasks'
                    : 'No completed tasks yet'
                }
                emptyDescription={
                  hasActiveFilters
                    ? 'Try adjusting your filters to view finished tasks.'
                    : 'Check the box next to any pending task when you finish it, and it will move here.'
                }
                onToggleComplete={handleToggleComplete}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                headerAction={
                  completedTasks.length > 0 ? (
                    <button
                      type="button"
                      onClick={handleClearCompleted}
                      className="min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
                    >
                      Clear completed
                    </button>
                  ) : undefined
                }
              />
            )}
          </div>
        </main>
      </div>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
      />

      {undoState && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg sm:right-6 sm:bottom-6"
        >
          <span className="max-w-[240px] truncate">{undoState.message}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="shrink-0 font-semibold text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => setUndoState(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
