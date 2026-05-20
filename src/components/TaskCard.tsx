/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, MessageSquare, AlertTriangle, User, ChevronRight, Folder, Tag, CheckSquare, Link } from 'lucide-react';
import { Task } from '../types';
import { getDueState, formatFriendlyDate } from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onEditClick: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEditClick }) => {
  const isOverdueAndNotDone = task.status !== 'Done' && task.dueDate && 
    (new Date(`${task.dueDate}T00:00:00Z`).getTime() < new Date('2026-05-20T00:00:00Z').getTime());
  
  const dueState = getDueState(task.dueDate);

  // Style properties based on priority - High Density Theme (Sleek side borders/accents)
  let priorityBorderClass = '';
  let priorityBadgeClass = '';

  switch (task.priority) {
    case 'Urgent':
      priorityBorderClass = 'border-l-[3.5px] border-l-rose-600 bg-rose-50/5 hover:bg-rose-50/20';
      priorityBadgeClass = 'bg-rose-100/70 border-rose-200 text-rose-800';
      break;
    case 'High':
      priorityBorderClass = 'border-l-[3.5px] border-l-amber-500 bg-amber-50/5 hover:bg-amber-50/20';
      priorityBadgeClass = 'bg-amber-100 text-amber-800 border-amber-255';
      break;
    case 'Medium':
      priorityBorderClass = 'border-l-[3.5px] border-l-slate-400 bg-slate-50/30';
      priorityBadgeClass = 'bg-slate-105 text-slate-705 border-slate-205';
      break;
    case 'Low':
      priorityBorderClass = 'border-l-[3.5px] border-l-blue-400 bg-blue-50/5';
      priorityBadgeClass = 'bg-blue-50 text-blue-705 border-blue-105';
      break;
  }

  // Adjust card outlines for critical overdue tags
  const overdueHighlightTheme = isOverdueAndNotDone 
    ? '!border-rose-450 !bg-rose-50/10 hover:!border-rose-400' 
    : '';

  // Generate initials for owner avatar
  const getInitials = (name?: string) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
    const cardEl = e.currentTarget as HTMLElement;
    cardEl.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const cardEl = e.currentTarget as HTMLElement;
    cardEl.style.opacity = '1';
  };

  // Checklist Calculations
  const hasChecklist = task.checklist && task.checklist.length > 0;
  const totalChecklist = task.checklist?.length || 0;
  const completedChecklist = task.checklist?.filter((item) => item.completed).length || 0;
  const checklistPercent = totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;

  return (
    <div
      id={`task-card-${task.id}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onEditClick(task)}
      className={`group relative flex flex-col justify-between rounded border border-slate-200 bg-white p-2.5 shadow-3xs transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xs cursor-grab active:cursor-grabbing ${priorityBorderClass} ${overdueHighlightTheme}`}
    >
      {/* Top row: Project badge, Priority badge & Info icons */}
      <div className="flex items-center justify-between gap-1 leading-none">
        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 bg-slate-50 border border-slate-200 rounded-sm text-[8px] font-extrabold text-slate-500 uppercase tracking-wider truncate max-w-[110px]">
          <Folder className="h-2 w-2 text-slate-400 shrink-0" />
          {task.project || 'General'}
        </span>
        
        <div className="flex items-center gap-1 shrink-0">
          <span className={`rounded-xs border px-1 py-0.2 text-[8px] font-extrabold uppercase tracking-wide ${priorityBadgeClass}`}>
            {task.priority}
          </span>
          
          {task.links && task.links.length > 0 && (
            <Link className="h-2.5 w-2.5 text-slate-400" />
          )}

          {task.comments && task.comments.length > 0 && (
            <div className="flex items-center gap-0.5 text-slate-400">
              <MessageSquare className="h-2.5 w-2.5" />
              <span className="font-mono text-[8px] font-extrabold text-slate-500">{task.comments.length}</span>
            </div>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <div className="mt-1.5">
        <h4 className="font-sans text-xs font-bold leading-snug tracking-tight text-slate-900 group-hover:text-indigo-650 transition-colors line-clamp-2">
          {task.title}
        </h4>
        
        {task.description && (
          <p className="mt-1 text-[11px] text-slate-500 line-clamp-2 leading-tight">
            {task.description}
          </p>
        )}
      </div>

      {/* Label Chips Row - max 2 widgets */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {task.labels.slice(0, 2).map((lbl) => (
            <span
              key={lbl}
              className="inline-flex items-center gap-0.5 px-1 bg-indigo-50/60 border border-indigo-100 rounded-2xs text-[8px] font-bold text-indigo-700 uppercase tracking-widest"
            >
              <Tag className="h-1.5 w-1.5 text-indigo-400 shrink-0" />
              {lbl}
            </span>
          ))}
          {task.labels.length > 2 && (
            <span className="text-[7px] text-slate-400 font-bold self-center">
              +{task.labels.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Checklist Progress Bar */}
      {hasChecklist && (
        <div className="mt-2 space-y-0.5">
          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-slate-500 uppercase leading-none">
            <span className="flex items-center gap-0.5">
              <CheckSquare className="h-2 w-2 text-indigo-500" /> Checklist Progresss
            </span>
            <span>{completedChecklist}/{totalChecklist} ({checklistPercent}%)</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full border border-slate-150 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${checklistPercent}%` }} />
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="my-2 border-t border-slate-100" />

      {/* Bottom Row: Owner, Due date */}
      <div className="flex items-center justify-between gap-1.5">
        {/* Owner details */}
        <div className="flex items-center gap-1 min-w-0">
          <div className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[8px] font-medium text-slate-600 ring-1 ring-slate-200">
            {task.owner ? getInitials(task.owner) : <User className="h-2.5 w-2.5 text-slate-400" />}
          </div>
          <span className="truncate text-[10px] text-slate-600 font-semibold select-none">
            {task.owner || 'Unassigned'}
          </span>
        </div>

        {/* Due date badge if exists */}
        {task.dueDate ? (
          <div className={`flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[8px] font-bold select-none leading-none shrink-0 ${
            isOverdueAndNotDone 
              ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse'
              : dueState.badgeClass || 'bg-slate-50 border-slate-205 text-slate-500'
          }`}>
            {(isOverdueAndNotDone || dueState.label === 'Due Today') && (
              <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
            )}
            <span>
              {isOverdueAndNotDone 
                ? 'OVERDUE • ' 
                : (dueState.label && dueState.label !== 'Normal' ? `${dueState.label.toUpperCase()} • ` : '')
              }
              {formatFriendlyDate(task.dueDate)}
            </span>
          </div>
        ) : (
          <span className="text-[8px] text-slate-400 font-mono select-none">No limit</span>
        )}
      </div>

      {/* Soft right indicator chevron (revealed on hover) */}
      <div className="absolute right-0.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-indigo-400">
        <ChevronRight className="h-3 w-3" />
      </div>
    </div>
  );
};
