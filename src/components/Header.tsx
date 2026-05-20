/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LayoutDashboard, AlertCircle, ShieldAlert, CheckCircle2, Calendar } from 'lucide-react';
import { BoardMetrics } from '../types';

interface HeaderProps {
  metrics: BoardMetrics;
}

export const Header: React.FC<HeaderProps> = ({ metrics }) => {
  // Format current date statically or nicely using standard JS
  const todayStr = 'May 20, 2026';

  return (
    <header className="border-b border-slate-250 bg-white px-4 py-2.5 shadow-xs">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Left side: branding - very compact high-density layout */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-indigo-600 text-white font-black text-xs shadow-sm">
            TWM
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 id="app-title" className="font-sans text-sm font-bold tracking-tight text-slate-900 leading-none">
                Team Work Management Lite
              </h1>
              <span className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded text-[9px] font-bold uppercase tracking-wider">
                High Density v2
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
              Shared planning, monitoring & velocity workstation • Autosaved Local Database
            </p>
          </div>
        </div>

        {/* Right side: quick date info */}
        <div className="flex items-center gap-1.5 self-start rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-600 sm:self-auto shadow-3xs">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>DATE: {todayStr.toUpperCase()}</span>
        </div>
      </div>

      {/* Metrics bento-style cards - high density */}
      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {/* Metric 1: Total */}
        <div className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50/50 p-1.5 transition-all hover:bg-slate-50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-indigo-100 text-indigo-700">
            <LayoutDashboard className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 leading-tight">Total Tasks</div>
            <div className="font-mono text-xs font-bold text-slate-900 leading-none">{metrics.total}</div>
          </div>
        </div>

        {/* Metric 2: Overdue */}
        <div className={`flex items-center gap-2 rounded border p-1.5 transition-all ${
          metrics.overdue > 0 
            ? 'border-red-200 bg-red-50/40 hover:bg-red-50/60' 
            : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
        }`}>
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${
            metrics.overdue > 0 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'
          }`}>
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 leading-tight">Overdue</div>
            <div className={`font-mono text-xs font-bold leading-none ${metrics.overdue > 0 ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
              {metrics.overdue}
            </div>
          </div>
        </div>

        {/* Metric 3: Urgent */}
        <div className={`flex items-center gap-2 rounded border p-1.5 transition-all ${
          metrics.urgent > 0 
            ? 'border-orange-200 bg-orange-50/40 hover:bg-orange-50/60' 
            : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
        }`}>
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${
            metrics.urgent > 0 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-400'
          }`}>
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 leading-tight">Urgent</div>
            <div className={`font-mono text-xs font-bold leading-none ${metrics.urgent > 0 ? 'text-orange-700' : 'text-slate-900'}`}>
              {metrics.urgent}
            </div>
          </div>
        </div>

        {/* Metric 4: Completed */}
        <div className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50/50 p-1.5 transition-all hover:bg-slate-50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 leading-tight">Completed</div>
            <div className="font-mono text-xs font-bold text-slate-900 leading-none">{metrics.completed}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
