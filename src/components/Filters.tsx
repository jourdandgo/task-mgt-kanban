/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, User, SlidersHorizontal, RefreshCw, AlertTriangle, Folder, Tag, Layers, CheckSquare, ShieldCheck } from 'lucide-react';
import { BoardFilters } from '../types';
import { PROJECTS, LABELS } from '../initialData';

interface FiltersProps {
  filters: BoardFilters;
  onChange: (updated: BoardFilters) => void;
  availableOwners: string[];
  onReset: () => void;
}

export const Filters: React.FC<FiltersProps> = ({
  filters,
  onChange,
  availableOwners,
  onReset,
}) => {
  const hasActiveFilters = 
    filters.search !== '' || 
    filters.owner !== '' || 
    filters.project !== '' || 
    filters.priority !== '' || 
    filters.status !== '' || 
    filters.label !== '' || 
    filters.showOverdueOnly || 
    filters.showDueThisWeek || 
    filters.unassignedOnly;

  return (
    <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
      <div className="flex flex-col gap-2">
        
        {/* Row 1: Primary filter selectors */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Search Box - high density */}
          <div className="relative min-w-[180px] grow sm:grow-0">
            <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
              <Search className="h-3.5 w-3.5" />
            </span>
            <input
              type="text"
              placeholder="Search title/desc..."
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              className="w-full text-2xs rounded border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-slate-950 placeholder-slate-400 shadow-3xs transition-all outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Owner Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 shrink-0">
              <User className="h-3.5 w-3.5" />
            </span>
            <select
              value={filters.owner}
              onChange={(e) => onChange({ ...filters, owner: e.target.value, unassignedOnly: false })}
              className="text-2xs font-bold rounded border border-slate-300 bg-white px-2 py-1.5 text-slate-700 shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">All Owners</option>
              {availableOwners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          {/* Project Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 shrink-0">
              <Folder className="h-3.5 w-3.5" />
            </span>
            <select
              value={filters.project}
              onChange={(e) => onChange({ ...filters, project: e.target.value })}
              className="text-2xs font-bold rounded border border-slate-300 bg-white px-2 py-1.5 text-slate-700 shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">All Projects</option>
              {PROJECTS.map((proj) => (
                <option key={proj} value={proj}>
                  {proj}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Label Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 shrink-0">
              <Tag className="h-3.5 w-3.5" />
            </span>
            <select
              value={filters.label}
              onChange={(e) => onChange({ ...filters, label: e.target.value })}
              className="text-2xs font-bold rounded border border-slate-300 bg-white px-2 py-1.5 text-slate-700 shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">All Tags</option>
              {LABELS.map((lbl) => (
                <option key={lbl} value={lbl}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 shrink-0">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <select
              value={filters.priority}
              onChange={(e) => onChange({ ...filters, priority: e.target.value })}
              className="text-2xs font-bold rounded border border-slate-300 bg-white px-2 py-1.5 text-slate-700 shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 shrink-0">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <select
              value={filters.status}
              onChange={(e) => onChange({ ...filters, status: e.target.value })}
              className="text-2xs font-bold rounded border border-slate-300 bg-white px-2 py-1.5 text-slate-700 shadow-3xs outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="Backlog">Backlog</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="For Review">For Review</option>
              <option value="Done">Done</option>
            </select>
          </div>

        </div>

        {/* Row 2: Checkboxes & reset triggers */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/50 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Overdue Checkbox */}
            <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-3xs text-slate-700 shadow-3xs transition-all hover:bg-slate-100 select-none">
              <input
                type="checkbox"
                checked={filters.showOverdueOnly}
                onChange={(e) => onChange({ ...filters, showOverdueOnly: e.target.checked })}
                className="h-3 w-3 rounded-xs border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="flex items-center gap-1 font-bold text-slate-655 uppercase">
                <AlertTriangle className={`h-3 w-3 ${filters.showOverdueOnly ? 'text-rose-500' : 'text-slate-400'}`} />
                Overdue only
              </span>
            </label>

            {/* Due This Week Checkbox */}
            <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-3xs text-slate-700 shadow-3xs transition-all hover:bg-slate-100 select-none">
              <input
                type="checkbox"
                checked={filters.showDueThisWeek}
                onChange={(e) => onChange({ ...filters, showDueThisWeek: e.target.checked })}
                className="h-3 w-3 rounded-xs border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="flex items-center gap-1 font-bold text-slate-655 uppercase">
                <CheckSquare className={`h-3 w-3 ${filters.showDueThisWeek ? 'text-indigo-600' : 'text-slate-400'}`} />
                Due week
              </span>
            </label>

            {/* Unassigned Only Checkbox */}
            <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-3xs text-slate-700 shadow-3xs transition-all hover:bg-slate-100 select-none">
              <input
                type="checkbox"
                checked={filters.unassignedOnly}
                onChange={(e) => onChange({ ...filters, unassignedOnly: e.target.checked, owner: e.target.checked ? '' : filters.owner })}
                className="h-3 w-3 rounded-xs border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="flex items-center gap-1 font-bold text-slate-655 uppercase">
                <ShieldCheck className={`h-3 w-3 ${filters.unassignedOnly ? 'text-indigo-600' : 'text-slate-400'}`} />
                Unassigned tasks
              </span>
            </label>
          </div>

          {/* Reset Filters / Counters */}
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={onReset}
                className="flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-1 text-3xs font-extrabold text-rose-700 hover:bg-rose-100/75 active:bg-rose-100 shadow-3xs cursor-pointer transition-all select-none"
              >
                <RefreshCw className="h-2.5 w-2.5" />
                Reset Filters
              </button>
            )}
            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
              {hasActiveFilters ? 'Filters Active' : 'All Tasks Displayed'}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
