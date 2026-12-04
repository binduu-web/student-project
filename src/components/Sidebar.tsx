import React from 'react';
import { CheckCircle2, Clock, LayoutList, RotateCcw, X } from 'lucide-react';
import { TaskPriority, TaskViewFilter } from '../types/task';

interface SidebarProps {
  activeView: TaskViewFilter;
  priorityFilter: TaskPriority | 'all';
  counts: {
    all: number;
    pending: number;
    completed: number;
    high: number;
    medium: number;
    low: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: TaskViewFilter) => void;
  onSelectPriority: (priority: TaskPriority | 'all') => void;
  onClearCompleted: () => void;
  onResetSamples: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  priorityFilter,
  counts,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onSelectPriority,
  onClearCompleted,
  onResetSamples,
}) => {
  const viewItems: {
    id: TaskViewFilter;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: TaskViewFilter.All,
      label: 'All Tasks',
      count: counts.all,
      icon: <LayoutList className="h-4 w-4" />,
    },
    {
      id: TaskViewFilter.Pending,
      label: 'Pending',
      count: counts.pending,
      icon: <Clock className="h-4 w-4" />,
    },
    {
      id: TaskViewFilter.Completed,
      label: 'Completed',
      count: counts.completed,
      icon: <CheckCircle2 className="h-4 w-4" />,
    },
  ];

  const priorityItems: {
    id: TaskPriority | 'all';
    label: string;
    count: number;
    textClass?: string;
  }[] = [
    { id: 'all', label: 'All priorities', count: counts.all },
    { id: TaskPriority.High, label: 'High priority', count: counts.high, textClass: 'text-red-700' },
    { id: TaskPriority.Medium, label: 'Medium priority', count: counts.medium, textClass: 'text-amber-700' },
    { id: TaskPriority.Low, label: 'Low priority', count: counts.low, textClass: 'text-emerald-700' },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div className="space-y-7">
        <div className="flex items-center justify-between px-2">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            StudyPlan
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Task views" className="space-y-1">
          <p className="px-2 pb-1 text-xs font-medium text-slate-400">Views</p>
          {viewItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-1">
          <p className="px-2 pb-1 text-xs font-medium text-slate-400">Priority filter</p>
          {priorityItems.map((item) => {
            const isActive = priorityFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPriority(item.id);
                  onCloseMobile();
                }}
                className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-slate-100 font-semibold text-slate-900'
                    : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className={isActive ? 'text-slate-900' : item.textClass ?? 'text-slate-600'}>
                  {item.label}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        {counts.completed > 0 && (
          <button
            type="button"
            onClick={() => {
              onClearCompleted();
              onCloseMobile();
            }}
            className="flex min-h-[38px] w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
          >
            Clear completed ({counts.completed})
          </button>
        )}

        {counts.all === 0 && (
          <button
            type="button"
            onClick={() => {
              onResetSamples();
              onCloseMobile();
            }}
            className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Load sample tasks</span>
          </button>
        )}

        <p className="px-2 pt-1 text-xs leading-relaxed text-slate-400">
          Tasks save automatically in this browser.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[256px] shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[272px] max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
