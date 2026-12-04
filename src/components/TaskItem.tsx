import React, { useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { Task } from '../types/task';
import { getDueDateMeta, getPriorityDisplay } from '../utils/taskStorage';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const priorityDisplay = getPriorityDisplay(task.priority);
  const dueMeta = getDueDateMeta(task.dueDate, task.completed);

  return (
    <li className="group flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-slate-50/70 sm:flex-row sm:items-start sm:justify-between sm:px-6">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={task.completed}
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-8 sm:w-8"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
              task.completed
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 bg-white text-transparent group-hover:border-blue-500'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={`text-[15px] font-semibold leading-snug break-words ${
              task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed break-words ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span
              className={`font-medium ${
                task.completed ? 'text-slate-400' : priorityDisplay.textClass
              }`}
            >
              {priorityDisplay.label}
            </span>

            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>

            <span
              className={`tabular-nums ${
                task.completed
                  ? 'text-slate-400'
                  : dueMeta.isOverdue
                    ? 'font-medium text-red-600'
                    : dueMeta.isDueSoon
                      ? 'font-medium text-amber-700'
                      : 'text-slate-500'
              }`}
            >
              {dueMeta.label}
            </span>

            {task.completed && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-medium text-emerald-700">Completed</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-1.5 pl-12 sm:pl-4">
        {confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                onDelete(task.id);
              }}
              className="min-h-[36px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete "${task.title}"`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </li>
  );
};
