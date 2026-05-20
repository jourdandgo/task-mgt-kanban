/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, Priority, Status } from '../types';
import { User, ShieldAlert, AlertCircle, CheckCircle2, ChevronRight, HelpCircle, Activity, Hourglass } from 'lucide-react';
import { formatFriendlyDate, getDueState } from '../utils/dateUtils';
import { AVAILABLE_OWNERS } from '../initialData';

interface MyTasksViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const MyTasksView: React.FC<MyTasksViewProps> = ({ tasks, onTaskClick }) => {
  // Preselect Sarah Chen if she is in the database, otherwise choice first available owner
  const [selectedOwner, setSelectedOwner] = useState<string>(
    AVAILABLE_OWNERS.includes('Sarah Chen') ? 'Sarah Chen' : AVAILABLE_OWNERS[0] || ''
  );

  // Extract all unique task owners to ensure dynamic support
  const uniqueOwners = Array.from(
    new Set(
      tasks
        .map((t) => t.owner)
        .filter((o) => o)
    )
  ).sort();

  // Consolidate list of owners
  const ownersList = Array.from(new Set([...AVAILABLE_OWNERS, ...uniqueOwners])).sort();

  const ownerTasks = tasks.filter((t) => t.owner === selectedOwner);

  // Categorization
  const todayStr = '2026-05-20';
  const todayTime = new Date(`${todayStr}T00:00:00Z`).getTime();

  const getMyTaskCategory = (task: Task): 'Overdue' | 'Due Today' | 'Due This Week' | 'Later' | 'Completed' => {
    if (task.status === 'Done') return 'Completed';
    if (!task.dueDate) return 'Later';

    const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
    const diffMs = dueTime - todayTime;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays > 0 && diffDays <= 7) return 'Due This Week';
    return 'Later';
  };

  // Grouping structure
  type MyTaskCat = 'Overdue' | 'Due Today' | 'Due This Week' | 'Later' | 'Completed';
  const grouped: Record<MyTaskCat, Task[]> = {
    'Overdue': [],
    'Due Today': [],
    'Due This Week': [],
    'Later': [],
    'Completed': [],
  };

  ownerTasks.forEach((task) => {
    const cat = getMyTaskCategory(task);
    grouped[cat].push(task);
  });

  // Calculate Owner Specific Metrics
  const totalAssigned = ownerTasks.length;
  const overdueCount = ownerTasks.filter((t) => {
    if (t.status === 'Done' || !t.dueDate) return false;
    const diffMs = new Date(`${t.dueDate}T00:00:00Z`).getTime() - todayTime;
    return diffMs < 0;
  }).length;
  
  const urgentCount = ownerTasks.filter((t) => t.priority === 'Urgent' && t.status !== 'Done').length;
  const completedCount = ownerTasks.filter((t) => t.status === 'Done').length;
  const totalEffort = ownerTasks.reduce((sum, t) => sum + (t.estimatedEffort || 0), 0);

  const getPriorityAccent = (priority: Priority) => {
    switch (priority) {
      case 'Urgent': return 'bg-rose-500';
      case 'High': return 'bg-amber-500';
      case 'Medium': return 'bg-slate-400';
      case 'Low': return 'bg-blue-400';
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Search/Selection bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 border border-slate-200 rounded shadow-3xs">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-indigo-100 text-indigo-700">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-800">
              Personal Capacity Dashboard
            </h3>
            <p className="text-[10px] text-slate-500">
              Filter by individual owner to evaluate work, velocity, and scheduled tasks.
            </p>
          </div>
        </div>
        
        {/* Dropdown Selector */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto min-w-[200px]">
          <span className="text-[10px] uppercase font-bold text-slate-500">COLLABORATOR:</span>
          <select
            value={selectedOwner}
            onChange={(e) => setSelectedOwner(e.target.value)}
            className="text-2xs font-extrabold rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-850 cursor-pointer shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            {ownersList.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {/* Metric 1 */}
        <div className="flex items-center gap-2 rounded border border-slate-200 bg-white p-2 shadow-3xs transition-all hover:bg-slate-50/50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-600">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-505 leading-none">Total Assigned</div>
            <div className="font-mono text-xs font-bold text-slate-900 leading-none mt-1">{totalAssigned}</div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className={`flex items-center gap-2 rounded border p-2 shadow-3xs transition-all ${
          overdueCount > 0 ? 'border-red-200 bg-red-50/40 hover:bg-red-50/60' : 'border-slate-200 bg-white'
        }`}>
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${
            overdueCount > 0 ? 'bg-red-100 text-red-650' : 'bg-slate-100 text-slate-400'
          }`}>
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-505 leading-none">Overdue Actions</div>
            <div className={`font-mono text-xs font-bold leading-none mt-1 ${overdueCount > 0 ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
              {overdueCount}
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className={`flex items-center gap-2 rounded border p-2 shadow-3xs transition-all ${
          urgentCount > 0 ? 'border-orange-200 bg-orange-50/40 hover:bg-orange-50/60' : 'border-slate-200 bg-white'
        }`}>
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${
            urgentCount > 0 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-400'
          }`}>
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-505 leading-none">Urgent Uncompleted</div>
            <div className={`font-mono text-xs font-bold leading-none mt-1 ${urgentCount > 0 ? 'text-orange-700' : 'text-slate-900'}`}>
              {urgentCount}
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="flex items-center gap-2 rounded border border-slate-200 bg-white p-2 shadow-3xs transition-all hover:bg-slate-50/50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-505 leading-none">Completed Tasks</div>
            <div className="font-mono text-xs font-bold text-slate-900 leading-none mt-1">{completedCount}</div>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="flex items-center gap-2 rounded border border-slate-200 bg-white p-2 shadow-3xs transition-all hover:bg-slate-50/50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-indigo-50 text-indigo-700">
            <Hourglass className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-550 leading-none">Estimated Effort</div>
            <div className="font-mono text-xs font-bold text-slate-900 leading-none mt-1">{totalEffort}h</div>
          </div>
        </div>
      </div>

      {/* Lanes representation */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 items-start">
        {(['Overdue', 'Due Today', 'Due This Week', 'Later', 'Completed'] as MyTaskCat[]).map((laneKey) => {
          const catTasks = grouped[laneKey];
          let laneColor = 'border-t-slate-300 bg-slate-50/40 text-slate-700';
          if (laneKey === 'Overdue') laneColor = 'border-t-rose-500 bg-rose-50/10 text-rose-805';
          else if (laneKey === 'Due Today') laneColor = 'border-t-amber-500 bg-amber-50/15 text-amber-805';
          else if (laneKey === 'Due This Week') laneColor = 'border-t-indigo-500 bg-indigo-50/5 text-indigo-805';
          else if (laneKey === 'Completed') laneColor = 'border-t-emerald-500 bg-emerald-50/10 text-emerald-805';

          return (
            <div
              key={laneKey}
              className={`flex flex-col rounded border border-slate-200 p-2 min-h-[380px] max-h-[560px] overflow-hidden ${laneColor}`}
            >
              {/* Lane title */}
              <div className="flex items-center justify-between px-1.5 py-1 mb-2 border-b border-slate-200/50 pb-1.5 select-none">
                <span className="text-[10px] font-extrabold uppercase tracking-widest truncate">
                  {laneKey}
                </span>
                <span className="text-2xs font-extrabold px-1.5 rounded bg-slate-200/50 text-slate-800">
                  {catTasks.length}
                </span>
              </div>

              {/* Lane content */}
              <div className="flex flex-col gap-2 overflow-y-auto pr-0.5 grow">
                {catTasks.length > 0 ? (
                  catTasks.map((task) => {
                    const compl = task.checklist?.filter((c) => c.completed).length || 0;
                    const tot = task.checklist?.length || 0;
                    return (
                      <div
                        key={task.id}
                        onClick={() => onTaskClick(task)}
                        className="group relative flex flex-col justify-between rounded border border-slate-200 bg-white p-2.5 shadow-3xs cursor-pointer transition-all hover:border-indigo-300 hover:shadow-xs select-none"
                      >
                        {/* Title accent */}
                        <div className="flex items-start gap-1">
                          <span className={`w-1 h-3 rounded-xs shrink-0 mt-0.5 ${getPriorityAccent(task.priority)}`} />
                          <h4 className="font-sans text-[11px] font-bold text-slate-900 group-hover:text-indigo-600 truncate max-w-[170px]">
                            {task.title}
                          </h4>
                        </div>

                        {/* Middle: Project and tags */}
                        {task.project && (
                          <div className="mt-1 text-[9px] font-medium text-slate-500">
                            PROJ: {task.project.toUpperCase()}
                          </div>
                        )}

                        {/* Checklist tracker */}
                        {tot > 0 && (
                          <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-slate-500">
                            <span>Checklist progress:</span>
                            <span className="font-extrabold text-slate-700">{compl}/{tot}</span>
                          </div>
                        )}

                        {/* Bottom Row */}
                        <div className="flex items-center justify-between gap-1 border-t border-slate-100 mt-2 pt-1.5 text-[9px]">
                          <span className={`font-mono text-slate-500 ${task.dueDate ? 'font-bold' : ''}`}>
                            {task.dueDate ? formatFriendlyDate(task.dueDate) : 'No due date'}
                          </span>
                          <span className="text-slate-400 font-extrabold uppercase tracking-wide">
                            {task.priority}
                          </span>
                        </div>

                        <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-indigo-400 transition-opacity">
                          <ChevronRight className="h-3 w-3" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center rounded border border-dashed border-slate-200 bg-white/20 py-8 px-1 text-center grow">
                    <HelpCircle className="h-4.5 w-4.5 text-slate-350" />
                    <p className="mt-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                      Clear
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
