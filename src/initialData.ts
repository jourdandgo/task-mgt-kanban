/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task } from './types';

export const AVAILABLE_OWNERS = [
  'Sarah Chen',
  'David Miller',
  'Elena Rostova',
  'Michael Poe',
  'Ana Reyes'
];

export const PROJECTS = [
  'Q3 Campaign',
  'Vendor Review',
  'Leadership Reporting',
  'Customer Feedback',
  'Process Improvement',
  'Product Launch'
];

export const LABELS = [
  'Marketing',
  'Operations',
  'Finance',
  'Customer',
  'Internal',
  'Risk',
  'Urgent Review'
];

// Today is 2026-05-20 according to workspace constraints
export const SAMPLE_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Finalize Q3 campaign brief',
    description: 'Structure overall campaign objectives, target audience personas, and multi-channel budget allocations for leadership checkoff.',
    owner: 'Sarah Chen',
    collaborators: ['Michael Poe', 'Ana Reyes'],
    project: 'Q3 Campaign',
    labels: ['Marketing', 'Urgent Review'],
    priority: 'Urgent',
    status: 'In Progress',
    startDate: '2026-05-10',
    dueDate: '2026-05-19', // Overdue
    estimatedEffort: 16,
    checklist: [
      { id: 'ch-1', text: 'Draft persona profile maps', completed: true },
      { id: 'ch-2', text: 'Complete channel spend allocations', completed: true },
      { id: 'ch-3', text: 'Incorporate senior leadership feedback', completed: false }
    ],
    comments: [
      { id: 'c-1', text: 'Waiting on final numbers from the product team before circulating this.', author: 'Sarah Chen', createdAt: '2026-05-18T10:30:00Z' },
      { id: 'c-2', text: 'I can send you the beta launch metrics if those help bolster the brief!', author: 'Michael Poe', createdAt: '2026-05-19T09:15:00Z' }
    ],
    links: [
      { id: 'l-1', label: 'Brief Slide Deck draft', url: 'https://docs.google.com/presentation/d/sample' }
    ],
    activityLog: [
      { id: 'act-1', action: 'Task initialized', createdAt: '2026-05-10T09:00:00Z' },
      { id: 'act-2', action: 'Completed checklist item: Draft persona profile maps', createdAt: '2026-05-15T12:00:00Z' },
      { id: 'act-3', action: 'Completed checklist item: Complete channel spend allocations', createdAt: '2026-05-18T14:30:00Z' }
    ],
    createdAt: '2026-05-10T09:00:00Z',
    updatedAt: '2026-05-19T10:30:00Z'
  },
  {
    id: 'task-2',
    title: 'Review external vendor proposal',
    description: 'Evaluate the external development agency proposal for pricing, timeline fit, and proof of concept qualifications.',
    owner: 'David Miller',
    collaborators: ['Sarah Chen'],
    project: 'Vendor Review',
    labels: ['Finance', 'Risk'],
    priority: 'High',
    status: 'To Do',
    startDate: '2026-05-18',
    dueDate: '2026-05-20', // Due today
    estimatedEffort: 8,
    checklist: [
      { id: 'ch-4', text: 'Analyze engineering cost breakdown', completed: false },
      { id: 'ch-5', text: 'Request client reference checks', completed: false }
    ],
    comments: [],
    links: [],
    activityLog: [
      { id: 'act-4', action: 'Task created', createdAt: '2026-05-17T14:20:00Z' }
    ],
    createdAt: '2026-05-17T14:20:00Z',
    updatedAt: '2026-05-17T14:20:00Z'
  },
  {
    id: 'task-3',
    title: 'Prepare leadership update deck',
    description: 'Compile key performance indicators, major upcoming project milestones, and resource capacity requests for the monthly steering committee.',
    owner: 'Elena Rostova',
    collaborators: ['Sarah Chen', 'David Miller'],
    project: 'Leadership Reporting',
    labels: ['Internal', 'Operations'],
    priority: 'Medium',
    status: 'Backlog',
    startDate: '2026-05-15',
    dueDate: '2026-05-22', // Due soon (within 3 days)
    estimatedEffort: 12,
    checklist: [
      { id: 'ch-6', text: 'Request Q2 runway variance reports', completed: true },
      { id: 'ch-7', text: 'Consolidate department delivery milestones', completed: false },
      { id: 'ch-8', text: 'Format charts to branding specifications', completed: false }
    ],
    comments: [
      { id: 'c-3', text: 'Draft slides are on the shared drive. Please slide in any edits by Wednesday.', author: 'Elena Rostova', createdAt: '2026-05-19T16:45:00Z' }
    ],
    links: [
      { id: 'l-2', label: 'Q3 Budget Runway sheet', url: 'https://docs.google.com/spreadsheets/d/sample' }
    ],
    activityLog: [
      { id: 'act-5', action: 'Task created', createdAt: '2026-05-14T08:10:00Z' },
      { id: 'act-6', action: 'Completed checklist item: Request Q2 runway variance reports', createdAt: '2026-05-19T11:00:00Z' }
    ],
    createdAt: '2026-05-14T08:10:00Z',
    updatedAt: '2026-05-19T16:45:00Z'
  },
  {
    id: 'task-4',
    title: 'Validate beta customer survey feedback',
    description: 'Review over 120 surveys gathered from the beta program, clean up tags, and categorize recurring feature requests.',
    owner: 'Michael Poe',
    collaborators: ['Ana Reyes'],
    project: 'Customer Feedback',
    labels: ['Customer', 'Internal'],
    priority: 'Low',
    status: 'Backlog',
    startDate: '2026-05-19',
    dueDate: '2026-05-25',
    estimatedEffort: 24,
    checklist: [
      { id: 'ch-9', text: 'Group survey text inputs by core pillar', completed: false },
      { id: 'ch-10', text: 'Summarize top 3 product complaints', completed: false }
    ],
    comments: [],
    links: [],
    activityLog: [
      { id: 'act-7', action: 'Task created', createdAt: '2026-05-18T11:00:00Z' }
    ],
    createdAt: '2026-05-18T11:00:00Z',
    updatedAt: '2026-05-18T11:00:00Z'
  },
  {
    id: 'task-5',
    title: 'Update remote onboarding documentation',
    description: 'Refine standard operating procedures regarding onboarding new remote contractors to align with our updated compliance workflows.',
    owner: 'David Miller',
    collaborators: [],
    project: 'Process Improvement',
    labels: ['Operations', 'Internal'],
    priority: 'Medium',
    status: 'For Review', // Backlog overdue
    startDate: '2026-05-08',
    dueDate: '2026-05-15', // Overdue
    estimatedEffort: 4,
    checklist: [
      { id: 'ch-11', text: 'Review new compliance policy guidelines', completed: true },
      { id: 'ch-12', text: 'Update the handbook pages 3-6', completed: true },
      { id: 'ch-13', text: 'Obtain final compliance validation sign-off', completed: false }
    ],
    comments: [
      { id: 'c-4', text: 'Legal gave their sign-off yesterday. Needs final eyes from HR operations.', author: 'David Miller', createdAt: '2026-05-16T11:00:00Z' }
    ],
    links: [],
    activityLog: [
      { id: 'act-8', action: 'Created task', createdAt: '2026-05-10T10:00:00Z' },
      { id: 'act-9', action: 'Completed checklist item: Review compliance policy', createdAt: '2026-05-12T11:00:00Z' },
      { id: 'act-10', action: 'Completed checklist item: Update handbook pages', createdAt: '2026-05-15T15:00:00Z' }
    ],
    createdAt: '2026-05-10T10:00:00Z',
    updatedAt: '2026-05-16T11:00:00Z'
  },
  {
    id: 'task-6',
    title: 'Confirm pre-launch compliance checklist',
    description: 'Verify all pre-deployment tests run correctly, backups are scheduled, support documentation is published, and rollback procedures are ready.',
    owner: 'Sarah Chen',
    collaborators: ['Michael Poe'],
    project: 'Product Launch',
    labels: ['Operations', 'Urgent Review'],
    priority: 'Urgent',
    status: 'For Review',
    startDate: '2026-05-10',
    dueDate: '2026-05-21', // Due tomorrow
    estimatedEffort: 10,
    checklist: [
      { id: 'ch-14', text: 'Run smoke tests in staging sandbox', completed: true },
      { id: 'ch-15', text: 'Confirm rollback procedure protocols', completed: false }
    ],
    comments: [],
    links: [],
    activityLog: [
      { id: 'act-11', action: 'Created task', createdAt: '2026-05-12T13:00:00Z' },
      { id: 'act-12', action: 'Completed checklist item: Run smoke tests', createdAt: '2026-05-19T14:00:00Z' }
    ],
    createdAt: '2026-05-12T13:00:00Z',
    updatedAt: '2026-05-19T15:00:00Z'
  },
  {
    id: 'task-7',
    title: 'Draft steering project status report',
    description: 'Summarize delivery metrics, update the Gantt chart forecasts, and list top risk contributors along with contingency efforts.',
    owner: 'Elena Rostova',
    collaborators: [],
    project: 'Leadership Reporting',
    labels: ['Operations', 'Internal'],
    priority: 'Low',
    status: 'Done',
    startDate: '2026-05-18',
    dueDate: '2026-05-20', // Due today - finished
    estimatedEffort: 5,
    checklist: [
      { id: 'ch-16', text: 'Export latest Gantt chart image', completed: true },
      { id: 'ch-17', text: 'Consolidate risk metrics survey', completed: true }
    ],
    comments: [
      { id: 'c-5', text: 'Completed and sent to distributions list!', author: 'Elena Rostova', createdAt: '2026-05-20T05:00:00Z' }
    ],
    links: [],
    activityLog: [
      { id: 'act-13', action: 'Created task', createdAt: '2026-05-19T10:00:00Z' },
      { id: 'act-14', action: 'Completed checklist item: Export Gantt', createdAt: '2026-05-20T03:00:00Z' },
      { id: 'act-15', action: 'Completed checklist item: Consolidate risks', createdAt: '2026-05-20T04:30:00Z' },
      { id: 'act-16', action: 'Moved task to Done status', createdAt: '2026-05-20T05:00:00Z' }
    ],
    createdAt: '2026-05-19T10:00:00Z',
    updatedAt: '2026-05-20T05:00:00Z',
    completedAt: '2026-05-20T05:00:00Z'
  },
  {
    id: 'task-8',
    title: 'Review Q2 spending Runway assumptions',
    description: 'Reconcile Q2 actual spending with predicted runway, examine variance parameters, and draft secondary forecast guidelines.',
    owner: 'Sarah Chen',
    collaborators: ['Elena Rostova'],
    project: 'Leadership Reporting',
    labels: ['Finance', 'Risk'],
    priority: 'High',
    status: 'Done',
    startDate: '2026-05-05',
    dueDate: '2026-05-15', // Overdue - finished
    estimatedEffort: 14,
    checklist: [
      { id: 'ch-18', text: 'Gather actuals receipts ledger', completed: true },
      { id: 'ch-19', text: 'Calculate final variance deviation math', completed: true }
    ],
    comments: [],
    links: [],
    activityLog: [
      { id: 'act-17', action: 'Task initialized', createdAt: '2026-05-08T09:00:00Z' },
      { id: 'act-18', action: 'Completed checklist: Gather actuals receipts', createdAt: '2026-05-11T12:00:00Z' },
      { id: 'act-19', action: 'Completed checklist: Calculate variance deviation', createdAt: '2026-05-14T10:00:00Z' },
      { id: 'act-20', action: 'Moved task to Done status', createdAt: '2026-05-15T17:00:00Z' }
    ],
    createdAt: '2026-05-08T09:00:00Z',
    updatedAt: '2026-05-15T17:00:00Z',
    completedAt: '2026-05-15T17:00:00Z'
  },
  {
    id: 'task-9',
    title: 'Coordinate team assignment re-allocations',
    description: 'Audit individual team velocity targets and load balances. Overcome bottlenecks by re-assigning work items.',
    owner: '', // Unassigned
    collaborators: [],
    project: 'Process Improvement',
    labels: ['Internal', 'Operations'],
    priority: 'Medium',
    status: 'To Do',
    startDate: '2026-05-18',
    dueDate: '2026-05-24', // Later
    estimatedEffort: 6,
    checklist: [
      { id: 'ch-20', text: 'Draft workload review metrics spreadsheet', completed: false }
    ],
    comments: [],
    links: [],
    activityLog: [],
    createdAt: '2026-05-18T10:00:00Z',
    updatedAt: '2026-05-18T10:00:00Z'
  },
  {
    id: 'task-10',
    title: 'Structure customer validation call questions',
    description: 'Build high density questionnaire guidelines for customer calls to extract feature requests about dashboard customization.',
    owner: 'Ana Reyes',
    collaborators: ['Michael Poe'],
    project: 'Customer Feedback',
    labels: ['Customer', 'Internal'],
    priority: 'Low',
    status: 'To Do',
    startDate: '2026-05-19',
    dueDate: '2026-05-20', // Due today
    estimatedEffort: 3,
    checklist: [
      { id: 'ch-21', text: 'Review 5 major help desk issues tickets', completed: true },
      { id: 'ch-22', text: 'Write questions on card dashboard layouts', completed: true }
    ],
    comments: [],
    links: [],
    activityLog: [
      { id: 'act-21', action: 'Completed checklist: Review help desk tickets', createdAt: '2026-05-19T17:00:00Z' },
      { id: 'act-22', action: 'Completed checklist: Write questions on layouts', createdAt: '2026-05-20T06:00:00Z' }
    ],
    createdAt: '2026-05-19T13:00:00Z',
    updatedAt: '2026-05-20T06:00:00Z'
  },
  {
    id: 'task-11',
    title: 'Address critical database latency issue',
    description: 'Resolve high latency issues identified inside performance audits showing up on product launches page.',
    owner: 'Michael Poe',
    collaborators: ['David Miller'],
    project: 'Product Launch',
    labels: ['Risk', 'Urgent Review'],
    priority: 'Urgent',
    status: 'In Progress',
    startDate: '2026-05-19',
    dueDate: '2026-05-21', // Due tomorrow
    estimatedEffort: 8,
    checklist: [
      { id: 'ch-23', text: 'Audit query execution performance tree plan', completed: false }
    ],
    comments: [
      { id: 'c-6', text: 'Queries look good, checking indices on launch IDs right now.', author: 'Michael Poe', createdAt: '2026-05-20T01:00:00Z' }
    ],
    links: [],
    activityLog: [],
    createdAt: '2026-05-19T11:00:00Z',
    updatedAt: '2026-05-20T01:00:00Z'
  },
  {
    id: 'task-12',
    title: 'Validate compliance security protocols',
    description: 'Ensure remote contract agreements are securely processed per compliance checklist laws.',
    owner: 'Ana Reyes',
    collaborators: ['David Miller'],
    project: 'Vendor Review',
    labels: ['Operations', 'Risk'],
    priority: 'High',
    status: 'Done',
    startDate: '2026-05-10',
    dueDate: '2026-05-14', // Overdue - finished
    estimatedEffort: 12,
    checklist: [
      { id: 'ch-24', text: 'Enforce legal policy templates parameters', completed: true }
    ],
    comments: [],
    links: [],
    activityLog: [],
    createdAt: '2026-05-10T08:00:00Z',
    updatedAt: '2026-05-14T17:00:00Z',
    completedAt: '2026-05-14T17:00:00Z'
  }
];
