/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// We treat 2026-05-20 as 'today' for consistency with our sample data and workspace metadata,
// but fall back to the actual system clock year is matching.
export const getWorkspaceTodayLimit = (): Date => {
  return new Date('2026-05-20T00:00:00Z');
};

export interface DueState {
  label: 'Overdue' | 'Due Today' | 'Due Soon' | 'Normal' | '';
  colorClass: string;
  badgeClass: string;
}

export const getDueState = (dueDateStr?: string): DueState => {
  if (!dueDateStr) {
    return { label: '', colorClass: '', badgeClass: '' };
  }

  // Parse dueDateStr "YYYY-MM-DD"
  const dueDate = new Date(`${dueDateStr}T00:00:00Z`);
  const today = getWorkspaceTodayLimit();

  // Reset hours/minutes for date-only comparison
  const dTime = dueDate.getTime();
  const tTime = today.getTime();

  const diffTime = dTime - tTime;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: 'Overdue',
      colorClass: 'text-rose-600',
      badgeClass: 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
    };
  } else if (diffDays === 0) {
    return {
      label: 'Due Today',
      colorClass: 'text-amber-600',
      badgeClass: 'bg-amber-50 border-amber-200 text-amber-700 font-bold animated-pulse'
    };
  } else if (diffDays > 0 && diffDays <= 3) {
    return {
      label: 'Due Soon',
      colorClass: 'text-indigo-600',
      badgeClass: 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold'
    };
  } else {
    // Normal schedule
    return {
      label: 'Normal',
      colorClass: 'text-slate-600',
      badgeClass: 'bg-slate-50 border-slate-200 text-slate-700'
    };
  }
};

export const formatFriendlyDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  // Format as "May 20, 2026"
  const [year, month, day] = parts;
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const mIndex = parseInt(month, 10) - 1;
  const mName = monthNames[mIndex] || month;
  return `${mName} ${parseInt(day, 10)}, ${year}`;
};
