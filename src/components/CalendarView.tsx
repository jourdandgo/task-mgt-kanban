/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Task, Priority, Status } from '../types';
import { Calendar, User, Folder, AlertTriangle, ArrowUpRight, HelpCircle } from 'lucide-react';
import { getDueState } from '../utils/dateUtils';

interface CalendarViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onTaskClick }) => {
  // Categorize tasks based on today (2026-05-20)
  const todayStr = '2026-05-20';
  const todayTime = new Date(`${todayStr}T00:00:00Z`).getTime();

  const getCategory = (task: Task): 'Overdue' | 'Due Today' | 'Due This Week' | 'Due Later' | 'No Due Date' => {
    if (!task.dueDate) return 'No Due Date';
    if (task.status === 'Done') return 'Due Later'; // Keep finished tasks from polluting overdue

    const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
    const diffMs = dueTime - todayTime;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays > 0 && diffDays <= 7) return 'Due This Week';
    return 'Due Later';
  };

  const columns = [
    { id: 'Overdue' as const, title: 'Overdue', color: 'border-t-rose-500 bg-rose-50/5 text-rose-800' },
    { id: 'Due Today' as const, title: 'Due Today', color: 'border-t-amber-500 bg-amber-50/10 text-amber-800' },
    { id: 'Due This Week' as const, title: 'Due This Week', color: 'border-t-indigo-500 bg-indigo-50/5 text-indigo-800' },
    { id: 'Due Later' as const, title: 'Due Later', color: 'border-t-slate-300 bg-slate-50/10 text-slate-700' },
    { id: 'No Due Date' as const, title: 'No Due Date', color: 'border-t-slate-100 bg-slate-200/5 text-slate-505' },
  ];

  type ColId = 'Overdue' | 'Due Today' | 'Due This Week' | 'Due Later' | 'No Due Date';
  const groupedTasks: Record<ColId, Task[]> = {
    'Overdue': [],
    'Due Today': [],
    'Due This Week': [],
    'Due Later': [],
    'No Due Date': [],
  };

  tasks.forEach((task) => {
    const cat = getCategory(task);
    groupedTasks[cat].push(task);
  });

  const getPriorityBadgeColor = (p: Priority) => {
    switch (p) {
      case 'Urgent': return 'bg-rose-100 text-rose-805 border-rose-200';
      case 'High': return 'bg-amber-100 text-amber-805 border-amber-250';
      case 'Medium': return 'bg-slate-100 text-slate-705 border-slate-200';
      case 'Low': return 'bg-blue-50 text-blue-705 border-blue-105';
    }
  };

  const getStatusDotColor = (s: Status) => {
    switch (s) {
      case 'Backlog': return 'bg-slate-400';
      case 'To Do': return 'bg-blue-500';
      case 'In Progress': return 'bg-indigo-500';
      case 'For Review': return 'bg-purple-500';
      case 'Done': return 'bg-emerald-500';
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Header Info Banner */}
      <div className="flex items-center gap-2 rounded border border-indigo-100 bg-indigo-50/40 p-2.5">
        <Calendar className="h-4 w-4 text-indigo-600 shrink-0" />
        <span className="text-2xs font-bold uppercase tracking-wider text-indigo-800">
          PLANNING TIMELINE: SCHEDULE INDEXED TO WEDNESDAY, MAY 20, 2026
        </span>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 items-start">
        {columns.map((col) => {
          const colTasks = groupedTasks[col.id];
          return (
            <div
              key={col.id}
              className={`flex flex-col rounded border border-slate-200/80 p-2 min-h-[460px] max-h-[640px] overflow-hidden ${col.color}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-1.5 py-1 mb-2 border-b border-slate-150/55 pb-1.5 select-none">
                <span className="text-[10px] font-extrabold uppercase tracking-widest">
                  {col.title}
                </span>
                <span className="text-xs font-extrabold px-1.5 rounded bg-slate-200/50 text-slate-700">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks scrolling container */}
              <div className="flex flex-col gap-2 overflow-y-auto pr-0.5 grow">
                {colTasks.length > 0 ? (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => onTaskClick(task)}
                      className="group relative flex flex-col justify-between rounded border border-slate-200 bg-white p-2.5 shadow-3xs cursor-pointer transition-all hover:border-indigo-300 hover:shadow-2xs select-none"
                    >
                      {/* Top metadata */}
                      <div className="flex items-center justify-between gap-1 mb-1 shadow-4xs">
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.2 bg-slate-50 border border-slate-150 rounded-xs text-[8px] font-extrabold text-slate-550 uppercase tracking-wide truncate max-w-[100px]">
                          <Folder className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                          {task.project || 'General'}
                        </span>
                        <span className={`rounded-2xs border px-1 py-0.2 text-[8px] font-bold uppercase ${getPriorityBadgeColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>

                      {/* Main Title */}
                      <h4 className="font-sans text-[11px] font-bold text-slate-850 group-hover:text-indigo-650 tracking-tight leading-snug line-clamp-2 mb-2">
                        {task.title}
                      </h4>

                      {/* Footer Row */}
                      <div className="flex items-center justify-between gap-1 border-t border-slate-100/70 pt-1.5 mt-1">
                        {/* Status chip */}
                        <div className="flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(task.status)}`} />
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                            {task.status}
                          </span>
                        </div>

                        {/* Owner details */}
                        <div className="flex items-center gap-1 min-w-0">
                          <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[8px] font-bold text-slate-600 ring-1 ring-slate-200">
                            {task.owner ? task.owner.split(' ').map((n) => n[0]).join('') : <User className="h-2 w-2 text-slate-400" />}
                          </div>
                          <span className="truncate text-[9px] text-slate-500 font-semibold select-none">
                            {task.owner ? task.owner.split(' ')[0] : 'Open'}
                          </span>
                        </div>
                      </div>

                      {/* Hover action indicator */}
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-indigo-400 transition-opacity">
                        <ArrowUpRight className="h-3 w-3" />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center rounded border border-dashed border-slate-200/60 bg-white/30 py-8 px-1 text-center">
                    <HelpCircle className="h-5 w-5 text-slate-350" />
                    <p className="mt-1 text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                      Zero agendas
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
