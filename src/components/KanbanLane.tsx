/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, ListCollapse, Inbox, Flame, Eye, CheckCircle2 } from 'lucide-react';
import { Task, Status } from '../types';
import { TaskCard } from './TaskCard';

interface KanbanLaneProps {
  status: Status;
  tasks: Task[];
  onAddTaskClick: (status: Status) => void;
  onEditTaskClick: (task: Task) => void;
  onMoveTask: (taskId: string, newStatus: Status) => void;
}

export const KanbanLane: React.FC<KanbanLaneProps> = ({
  status,
  tasks,
  onAddTaskClick,
  onEditTaskClick,
  onMoveTask,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  // Map status designations to icons and colors - High Density Style
  let Icon = ListCollapse;
  let headerColor = 'text-slate-700 bg-white border-slate-200';
  let badgeColor = 'bg-slate-100 text-slate-700';

  switch (status) {
    case 'Backlog':
      Icon = Inbox;
      headerColor = 'text-slate-500 bg-white border-slate-200';
      badgeColor = 'bg-slate-100 text-slate-500';
      break;
    case 'To Do':
      Icon = ListCollapse;
      headerColor = 'text-blue-700 bg-blue-50/60 border-blue-150';
      badgeColor = 'bg-blue-100/80 text-blue-800';
      break;
    case 'In Progress':
      Icon = Flame;
      headerColor = 'text-indigo-700 bg-indigo-50/60 border-indigo-150';
      badgeColor = 'bg-indigo-100 text-indigo-800 font-bold';
      break;
    case 'For Review':
      Icon = Eye;
      headerColor = 'text-purple-700 bg-purple-50/60 border-purple-150';
      badgeColor = 'bg-purple-100/80 text-purple-800 font-bold';
      break;
    case 'Done':
      Icon = CheckCircle2;
      headerColor = 'text-emerald-700 bg-emerald-50/60 border-emerald-150';
      badgeColor = 'bg-emerald-100/80 text-emerald-800 font-bold';
      break;
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onMoveTask(taskId, status);
    }
  };

  return (
    <div
      id={`kanban-lane-${status.toLowerCase().replace(/\s+/g, '-')}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-72 flex-shrink-0 flex flex-col rounded border bg-slate-50/80 p-2.5 transition-colors duration-200 min-h-[460px] ${
        isDragOver 
          ? 'border-indigo-500 bg-indigo-50/15' 
          : 'border-slate-200'
      }`}
    >
      {/* Lane Header - very high density matching the source HTML */}
      <div className={`flex items-center justify-between rounded px-2 py-1.5 border ${headerColor} shadow-3xs`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="font-sans text-2xs font-extrabold uppercase tracking-wider truncate">
            {status}
          </span>
        </div>
        <span className={`flex h-4.5 min-w-4.5 px-1 items-center justify-center rounded-full text-[10px] font-extrabold leading-none ${badgeColor}`}>
          {tasks.length}
        </span>
      </div>

      {/* Add Task Button inside column */}
      <button
        onClick={() => onAddTaskClick(status)}
        className="mt-2 flex w-full items-center justify-center gap-1 rounded border border-dashed border-slate-300 bg-white py-1.5 text-2xs font-bold text-slate-500 transition-all hover:border-indigo-400 hover:text-indigo-600 active:bg-slate-50 cursor-pointer shadow-3xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500 select-none"
      >
        <Plus className="h-3 w-3" />
        Add Task
      </button>

      {/* Tasks scrolling list - high density list spacing */}
      <div className="mt-2 flex flex-col gap-2 overflow-y-auto pr-0.5 max-h-[600px] grow min-h-[220px]">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEditClick={onEditTaskClick}
            />
          ))
        ) : (
          /* Empty state - very compact high density mockup style */
          <div className="flex flex-col items-center justify-center rounded border border-dashed border-slate-200 bg-white/30 py-6 px-1 text-center grow">
            <Inbox className="h-6 w-6 text-slate-300" />
            <p className="mt-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Empty Lane
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
