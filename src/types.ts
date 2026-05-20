/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Status = 'Backlog' | 'To Do' | 'In Progress' | 'For Review' | 'Done';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  text: string;
  author?: string;
  createdAt: string; // ISO string
}

export interface Link {
  id: string;
  label: string;
  url: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  createdAt: string; // ISO string
}

export interface Task {
  id: string;
  title: string;
  description: string;
  owner: string;
  collaborators: string[];
  project: string;
  labels: string[];
  priority: Priority;
  status: Status;
  startDate?: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  estimatedEffort?: number; // hours or days
  checklist: ChecklistItem[];
  comments: Comment[];
  links: Link[];
  activityLog: ActivityLogItem[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string; // ISO string
}

export interface BoardFilters {
  search: string;
  owner: string;
  project: string;
  priority: string;
  status: string;
  label: string;
  showOverdueOnly: boolean;
  showDueThisWeek: boolean;
  unassignedOnly: boolean;
}

export interface BoardMetrics {
  total: number;
  completed: number;
  overdue: number;
  urgent: number;
  dueThisWeek: number;
  unassigned: number;
  stuckInReview: number;
  avgChecklistCompletion: number; // percentage
}

export type ActiveView = 'Board' | 'Table' | 'Calendar' | 'MyTasks' | 'Dashboard';
