import React from 'react';
import { Plus } from 'lucide-react';
import { Task } from '../types/task';
import { TaskItem } from './TaskItem';

interface TaskSectionProps {
  title: string;
  subtitle: string;
  tasks: Task[];
  emptyTitle: string;
  emptyDescription: string;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onAddNew?: () => void;
  headerAction?: React.ReactNode;
}

export const TaskSection: React.FC<TaskSectionProps> = ({
  title,
  subtitle,
  tasks,
  emptyTitle,
  emptyDescription,
  onToggleComplete,
  onEdit,
  onDelete,
  onAddNew,
  headerAction,
}) => {
  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden text-xs text-slate-500 sm:inline">{subtitle}</span>
        </div>

        {headerAction}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {tasks.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-800">{emptyTitle}</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              {emptyDescription}
            </p>
            {onAddNew && (
              <button
                type="button"
                onClick={onAddNew}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Plus className="h-4 w-4" />
                <span>Add a Task</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
