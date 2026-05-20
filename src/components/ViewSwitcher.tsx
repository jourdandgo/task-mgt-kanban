/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Kanban, Table, Calendar, UserCheck, BarChart3 } from 'lucide-react';
import { ActiveView } from '../types';

interface ViewSwitcherProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
}

export const ViewSwitcher: React.FC<ViewSwitcherProps> = ({ activeView, onViewChange }) => {
  const tabs = [
    { id: 'Board' as ActiveView, label: 'Board View', icon: Kanban },
    { id: 'Table' as ActiveView, label: 'Table View', icon: Table },
    { id: 'Calendar' as ActiveView, label: 'Calendar View', icon: Calendar },
    { id: 'MyTasks' as ActiveView, label: 'My Tasks', icon: UserCheck },
    { id: 'Dashboard' as ActiveView, label: 'Dashboard', icon: BarChart3 },
  ];

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-2.5 flex items-center justify-between shadow-3xs">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onViewChange(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-2xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer select-none ${
                isActive
                  ? 'bg-indigo-50 border border-indigo-200 text-indigo-700 shadow-3xs'
                  : 'bg-transparent border border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <TabIcon className={`h-3.5 w-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      
      <div className="hidden md:flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
          Team Sync Enabled
        </span>
      </div>
    </div>
  );
};
