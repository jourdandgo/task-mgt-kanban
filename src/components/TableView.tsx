/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, Priority, Status } from '../types';
import { ArrowUpDown, User, Calendar, Folder, ClipboardList, CheckCircle2, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { formatFriendlyDate, getDueState } from '../utils/dateUtils';

interface TableViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

type SortField = 'dueDate' | 'priority' | 'status' | 'owner' | 'title';
type SortOrder = 'asc' | 'desc';

export const TableView: React.FC<TableViewProps> = ({ tasks, onTaskClick }) => {
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const priorityWeight = {
    'Urgent': 4,
    'High': 3,
    'Medium': 2,
    'Low': 1
  };

  const statusWeight = {
    'Backlog': 1,
    'To Do': 2,
    'In Progress': 3,
    'For Review': 4,
    'Done': 5
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    let comparison = 0;

    if (sortField === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortField === 'dueDate') {
      const aVal = a.dueDate || '9999-99-99';
      const bVal = b.dueDate || '9999-99-99';
      comparison = aVal.localeCompare(bVal);
    } else if (sortField === 'priority') {
      comparison = (priorityWeight[a.priority] || 0) - (priorityWeight[b.priority] || 0);
    } else if (sortField === 'status') {
      comparison = (statusWeight[a.status] || 0) - (statusWeight[b.status] || 0);
    } else if (sortField === 'owner') {
      const aOwner = a.owner || 'Unassigned';
      const bOwner = b.owner || 'Unassigned';
      comparison = aOwner.localeCompare(bOwner);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const getPriorityBadgeClass = (priority: Priority) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-rose-50 border-rose-200 text-rose-700';
      case 'High':
        return 'bg-amber-50 border-amber-250 text-amber-700';
      case 'Medium':
        return 'bg-slate-100 border-slate-200 text-slate-700';
      case 'Low':
        return 'bg-blue-50/60 border-blue-100 text-blue-700';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-600';
    }
  };

  const getStatusBadgeClass = (status: Status) => {
    switch (status) {
      case 'Backlog':
        return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'To Do':
        return 'bg-blue-50/60 border-blue-150 text-blue-800';
      case 'In Progress':
        return 'bg-indigo-50/60 border-indigo-150 text-indigo-800';
      case 'For Review':
        return 'bg-purple-50/60 border-purple-150 text-purple-800';
      case 'Done':
        return 'bg-emerald-50/60 border-emerald-150 text-emerald-800';
    }
  };

  return (
    <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-3xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider select-none">
              <th className="px-4 py-3 min-w-[220px]">
                <button onClick={() => handleSort('title')} className="flex items-center gap-1 hover:text-slate-800 cursor-pointer">
                  Task Title
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 min-w-[120px]">Project</th>
              <th className="px-4 py-3 min-w-[110px]">
                <button onClick={() => handleSort('owner')} className="flex items-center gap-1 hover:text-slate-800 cursor-pointer">
                  Owner
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 min-w-[90px]">
                <button onClick={() => handleSort('priority')} className="flex items-center gap-1 hover:text-slate-800 cursor-pointer">
                  Priority
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 min-w-[100px]">
                <button onClick={() => handleSort('status')} className="flex items-center gap-1 hover:text-slate-800 cursor-pointer">
                  Status
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 min-w-[100px]">Start Date</th>
              <th className="px-4 py-3 min-w-[115px]">
                <button onClick={() => handleSort('dueDate')} className="flex items-center gap-1 hover:text-slate-800 cursor-pointer">
                  Due Date
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center min-w-[80px]">Checklist</th>
              <th className="px-4 py-3 text-center min-w-[80px]">Effort</th>
              <th className="px-4 py-3 min-w-[100px]">Last Updated</th>
              <th className="px-3 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150">
            {sortedTasks.length > 0 ? (
              sortedTasks.map((task) => {
                const totalItems = task.checklist?.length || 0;
                const completedItems = task.checklist?.filter((c) => c.completed).length || 0;
                const dueState = getDueState(task.dueDate);

                return (
                  <tr
                    key={task.id}
                    onClick={() => onTaskClick(task)}
                    className="group hover:bg-slate-50/50 cursor-pointer transition-colors text-xs text-slate-700"
                  >
                    {/* Task Title */}
                    <td className="px-4 py-2.5 font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      <div className="flex flex-col gap-0.5">
                        <span className="line-clamp-1">{task.title}</span>
                        {task.description && (
                          <span className="text-[10px] font-normal text-slate-450 line-clamp-1">
                            {task.description}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Project */}
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded-sm text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                        <Folder className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                        {task.project || 'General'}
                      </span>
                    </td>

                    {/* Owner */}
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[9px] font-bold text-indigo-700 ring-1 ring-indigo-150">
                          {task.owner ? task.owner.split(' ').map((n) => n[0]).join('') : <User className="h-2.5 w-2.5 text-slate-400" />}
                        </div>
                        <span className="truncate font-semibold text-slate-700">
                          {task.owner || 'Unassigned'}
                        </span>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="px-4 py-2.5">
                      <span className={`inline-block rounded-xs border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${getPriorityBadgeClass(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-2.5">
                      <span className={`inline-block rounded-xs border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${getStatusBadgeClass(task.status)}`}>
                        {task.status}
                      </span>
                    </td>

                    {/* Start Date */}
                    <td className="px-4 py-2.5 font-mono text-[10px] text-slate-500">
                      {task.startDate ? formatFriendlyDate(task.startDate) : '—'}
                    </td>

                    {/* Due Date */}
                    <td className="px-4 py-2.5">
                      {task.dueDate ? (
                        <span className={`inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[9px] font-bold ${dueState.badgeClass}`}>
                          {dueState.label === 'Overdue' && <AlertTriangle className="h-2.5 w-2.5 animate-pulse" />}
                          <span>{formatFriendlyDate(task.dueDate)}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">—</span>
                      )}
                    </td>

                    {/* Checklist Progress */}
                    <td className="px-4 py-2.5 text-center">
                      {totalItems > 0 ? (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="font-mono text-[10px] font-extrabold text-slate-650 leading-none">
                            {completedItems}/{totalItems}
                          </span>
                          <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${(completedItems / totalItems) * 100}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-350">—</span>
                      )}
                    </td>

                    {/* Estimated Effort */}
                    <td className="px-4 py-2.5 text-center font-semibold text-slate-700">
                      {task.estimatedEffort ? (
                        <span className="font-mono text-xs">{task.estimatedEffort}h</span>
                      ) : (
                        <span className="text-slate-350 text-[11px] font-normal">—</span>
                      )}
                    </td>

                    {/* Last Updated */}
                    <td className="px-4 py-2.5 text-slate-500 font-mono text-[10px]">
                      {new Date(task.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>

                    {/* Action Hover */}
                    <td className="px-3 py-2.5 text-right text-slate-300 group-hover:text-indigo-600 transition-colors">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={11} className="text-center py-10">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <ClipboardList className="h-8 w-8 text-slate-300" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      No matching tasks found
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
