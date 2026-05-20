/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Task, Status, Priority } from '../types';
import { LayoutDashboard, CheckSquare, AlertCircle, ShieldAlert, Calendar, Users, Eye, Percent, TrendingUp, FolderClosed, Kanban } from 'lucide-react';
import { AVAILABLE_OWNERS } from '../initialData';

interface DashboardViewProps {
  tasks: Task[];
  onViewChange: (view: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ tasks }) => {
  const todayTime = new Date('2026-05-20T00:00:00Z').getTime();

  // Helper calculation metrics
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Done').length;
  
  const overdue = tasks.filter((t) => {
    if (t.status === 'Done' || !t.dueDate) return false;
    const dueTime = new Date(`${t.dueDate}T00:00:00Z`).getTime();
    return dueTime < todayTime;
  }).length;

  const urgent = tasks.filter((t) => t.priority === 'Urgent' && t.status !== 'Done').length;

  const dueThisWeek = tasks.filter((t) => {
    if (t.status === 'Done' || !t.dueDate) return false;
    const dueTime = new Date(`${t.dueDate}T00:00:00Z`).getTime();
    const diff = dueTime - todayTime;
    return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
  }).length;

  const unassigned = tasks.filter((t) => !t.owner).length;
  const stuckInReview = tasks.filter((t) => t.status === 'For Review').length;

  // Average Checklist Completion
  let checklistTotal = 0;
  let checklistCompleted = 0;
  tasks.forEach((t) => {
    if (t.checklist && t.checklist.length > 0) {
      checklistTotal += t.checklist.length;
      checklistCompleted += t.checklist.filter((i) => i.completed).length;
    }
  });
  const avgChecklistComp = checklistTotal > 0 ? Math.round((checklistCompleted / checklistTotal) * 100) : 0;

  // Visual Breakdown Helpers
  // 1. By status
  const statusCounts: Record<Status, number> = {
    'Backlog': 0,
    'To Do': 0,
    'In Progress': 0,
    'For Review': 0,
    'Done': 0,
  };
  tasks.forEach((t) => {
    if (statusCounts[t.status] !== undefined) {
      statusCounts[t.status]++;
    }
  });

  // 2. By priority
  const priorityCounts: Record<Priority, number> = {
    'Urgent': 0,
    'High': 0,
    'Medium': 0,
    'Low': 0,
  };
  tasks.forEach((t) => {
    if (priorityCounts[t.priority] !== undefined) {
      priorityCounts[t.priority]++;
    }
  });

  // 3. By owner workload (total tasks / completed tasks per owner)
  const owners = Array.from(new Set([...AVAILABLE_OWNERS, ...tasks.map((t) => t.owner).filter((o) => o)]));
  const ownerWorkloads = owners.map((owner) => {
    const assignedTasks = tasks.filter((t) => t.owner === owner);
    const completedTasks = assignedTasks.filter((t) => t.status === 'Done').length;
    const overdueTasks = assignedTasks.filter((t) => {
      if (t.status === 'Done' || !t.dueDate) return false;
      return new Date(`${t.dueDate}T00:00:00Z`).getTime() < todayTime;
    }).length;

    return {
      owner,
      total: assignedTasks.length,
      completed: completedTasks,
      overdue: overdueTasks
    };
  }).sort((a, b) => b.total - a.total);

  // 4. Tasks by project
  const projects = Array.from(new Set(tasks.map((t) => t.project || 'General')));
  const projectStats = projects.map((proj) => {
    const projTasks = tasks.filter((t) => t.project === proj);
    const projDone = projTasks.filter((t) => t.status === 'Done').length;
    return {
      project: proj,
      total: projTasks.length,
      done: projDone,
      percent: projTasks.length > 0 ? Math.round((projDone / projTasks.length) * 100) : 0
    };
  }).sort((a, b) => b.total - a.total);

  return (
    <div className="flex flex-col gap-4">
      
      {/* 2x4 Metric Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {/* KPI 1 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Total Index</span>
            <LayoutDashboard className="h-3.5 w-3.5 text-indigo-550" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{total}</div>
          <span className="text-[8px] text-slate-400 font-medium">Accumulated tasks</span>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Completed</span>
            <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{completed}</div>
          <span className="text-[8px] text-emerald-600 font-bold uppercase tracking-wider">
            {total > 0 ? Math.round((completed / total) * 100) : 0}% delivery rate
          </span>
        </div>

        {/* KPI 3 */}
        <div className={`border rounded p-2.5 flex flex-col justify-between shadow-3xs ${
          overdue > 0 ? 'bg-red-50/50 border-red-200' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Overdue</span>
            <AlertCircle className={`h-3.5 w-3.5 ${overdue > 0 ? 'text-red-500' : 'text-slate-400'}`} />
          </div>
          <div className={`mt-2 text-base font-extrabold font-mono ${overdue > 0 ? 'text-red-600' : 'text-slate-900'}`}>{overdue}</div>
          <span className="text-[8px] text-slate-400 font-medium">Schedules passed deadline</span>
        </div>

        {/* KPI 4 */}
        <div className={`border rounded p-2.5 flex flex-col justify-between shadow-3xs ${
          urgent > 0 ? 'bg-orange-50/50 border-orange-200' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">Urgent</span>
            <ShieldAlert className={`h-3.5 w-3.5 ${urgent > 0 ? 'text-orange-600' : 'text-slate-400'}`} />
          </div>
          <div className={`mt-2 text-base font-extrabold font-mono ${urgent > 0 ? 'text-orange-700' : 'text-slate-900'}`}>{urgent}</div>
          <span className="text-[8px] text-slate-400 font-medium">Critical focus blocks</span>
        </div>

        {/* KPI 5 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505">Due This Week</span>
            <Calendar className="h-3.5 w-3.5 text-indigo-500" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{dueThisWeek}</div>
          <span className="text-[8px] text-slate-400 font-medium">7 days schedule radar</span>
        </div>

        {/* KPI 6 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505">Unassigned</span>
            <Users className="h-3.5 w-3.5 text-blue-500" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{unassigned}</div>
          <span className="text-[8px] text-slate-400 font-medium">Awaiting ownership</span>
        </div>

        {/* KPI 7 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505">In Review</span>
            <Eye className="h-3.5 w-3.5 text-purple-600" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{stuckInReview}</div>
          <span className="text-[8px] text-slate-400 font-medium">Pending validation</span>
        </div>

        {/* KPI 8 */}
        <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-col justify-between shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505">Subtasks Rate</span>
            <Percent className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-2 text-base font-extrabold text-slate-900 font-mono">{avgChecklistComp}%</div>
          <span className="text-[8px] text-slate-400 font-medium">Checklist items completed</span>
        </div>
      </div>

      {/* Visual summaries charts segment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Chart Card 1: Status Distribution */}
        <div className="bg-white border border-slate-200 rounded p-3 shadow-3xs flex flex-col justify-between">
          <div>
            <h4 className="text-2xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
              <Kanban className="h-3.5 w-3.5" />
              Lanes Capacity Allocations
            </h4>
            <span className="text-[9px] text-slate-450">Active distribution per kanban stage</span>
          </div>

          <div className="mt-4 space-y-2">
            {(Object.keys(statusCounts) as Status[]).map((stage) => {
              const count = statusCounts[stage];
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              let barColor = 'bg-blue-500';
              if (stage === 'Backlog') barColor = 'bg-slate-400';
              else if (stage === 'In Progress') barColor = 'bg-indigo-600';
              else if (stage === 'For Review') barColor = 'bg-purple-500';
              else if (stage === 'Done') barColor = 'bg-emerald-500';

              return (
                <div key={stage} className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-650 uppercase font-bold text-[9px]">{stage}</span>
                    <span className="text-slate-900 font-mono">{count} tasks ({pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart Card 2: Team Workloads load index */}
        <div className="bg-white border border-slate-200 rounded p-3 shadow-3xs flex flex-col justify-between">
          <div>
            <h4 className="text-2xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Team Velocity & Blockers
            </h4>
            <span className="text-[9px] text-slate-450">Allocated load and overdue flags per person</span>
          </div>

          <div className="mt-3.5 space-y-2.5 max-h-[220px] overflow-y-auto pr-0.5">
            {ownerWorkloads.map(({ owner, total: assignedTotal, completed: assignedDone, overdue: assignedOver }) => {
              const maxAssigned = Math.max(...ownerWorkloads.map((w) => w.total), 1);
              const progressPct = Math.round((assignedTotal / maxAssigned) * 100);

              return (
                <div key={owner} className="space-y-1">
                  <div className="flex justify-between items-center text-[9px]">
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-slate-100 ring-1 ring-slate-200 rounded-full flex items-center justify-center font-bold text-[8px] text-slate-650 text-center">
                        {owner.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <span className="font-bold text-slate-700">{owner}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                      <span>{assignedDone}/{assignedTotal} Completed</span>
                      {assignedOver > 0 && (
                        <span className="text-[8px] px-1 bg-rose-100 border border-rose-250 text-rose-600 rounded">
                          {assignedOver} OVERDUE
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                    <div className="bg-indigo-600 h-full rounded-l" style={{ width: `${(assignedDone / maxAssigned) * 100}%` }} />
                    <div className="bg-indigo-200 h-full" style={{ width: `${((assignedTotal - assignedDone) / maxAssigned) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart Card 3: Priority Index weights */}
        <div className="bg-white border border-slate-200 rounded p-3 shadow-3xs flex flex-col justify-between">
          <div>
            <h4 className="text-2xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              Priorities Weight Index
            </h4>
            <span className="text-[9px] text-slate-450">Critically scaled tasks backlog</span>
          </div>

          <div className="mt-4 space-y-2">
            {(Object.keys(priorityCounts) as Priority[]).map((prio) => {
              const count = priorityCounts[prio];
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              let color = 'bg-slate-350';
              if (prio === 'Urgent') color = 'bg-rose-600';
              else if (prio === 'High') color = 'bg-amber-500';
              else if (prio === 'Medium') color = 'bg-slate-450';
              else if (prio === 'Low') color = 'bg-blue-400';

              return (
                <div key={prio} className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-655 uppercase text-[9px] font-bold">{prio}</span>
                    <span className="text-slate-900 font-mono">{count} tasks ({pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid Row 2: Projects Progression report */}
      <div className="bg-white border border-slate-200 rounded p-3 shadow-3xs">
        <h4 className="text-2xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1 mb-1">
          <FolderClosed className="h-3.5 w-3.5 text-indigo-650" />
          Active Initiatives & Project Progress
        </h4>
        <span className="text-[10px] text-slate-400 mb-3.5 block">Delivery completions ratios grouped by initiatives</span>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {projectStats.map(({ project, total: prTotal, done: prDone, percent }) => {
            return (
              <div key={project} className="border border-slate-150 rounded p-2.5 hover:bg-slate-50/20 transition-all">
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-2xs font-bold text-slate-800 tracking-tight">{project}</span>
                  <span className="font-mono text-[10px] font-extrabold text-slate-600">
                    {prDone}/{prTotal} Done
                  </span>
                </div>
                
                {/* Visual completion progress */}
                <div className="space-y-1">
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-150">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percent}%` }} />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-405 font-bold">
                    <span className="uppercase tracking-wider">INDEX</span>
                    <span>{percent}% COMPLETE</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
