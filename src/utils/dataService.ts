/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, ChecklistItem, Comment, Link, ActivityLogItem, Status, Priority } from '../types';
import { SAMPLE_TASKS } from '../initialData';

const LOCAL_STORAGE_KEY = 'board_tasks_v2';

export const loadTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      saveTasks(SAMPLE_TASKS);
      return SAMPLE_TASKS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load tasks from localStorage, loading fallbacks.', err);
    return SAMPLE_TASKS;
  }
};

export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage.', err);
  }
};

export const createTask = (taskData: Partial<Task>): Task => {
  const nowStr = new Date().toISOString();
  const id = `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  const newTask: Task = {
    id,
    title: taskData.title || 'Untitled Task',
    description: taskData.description || '',
    owner: taskData.owner || '',
    collaborators: taskData.collaborators || [],
    project: taskData.project || 'General',
    labels: taskData.labels || [],
    priority: taskData.priority || 'Medium',
    status: taskData.status || 'To Do',
    startDate: taskData.startDate || '',
    dueDate: taskData.dueDate || '',
    estimatedEffort: taskData.estimatedEffort || 0,
    checklist: taskData.checklist || [],
    comments: taskData.comments || [],
    links: taskData.links || [],
    activityLog: [
      { id: `act-${Date.now()}-init`, action: 'Task created', createdAt: nowStr }
    ],
    createdAt: nowStr,
    updatedAt: nowStr,
    completedAt: taskData.status === 'Done' ? nowStr : undefined
  };

  const tasks = loadTasks();
  tasks.unshift(newTask);
  saveTasks(tasks);
  return newTask;
};

export const updateTask = (taskId: string, updates: Partial<Task>): Task[] => {
  const nowStr = new Date().toISOString();
  const tasks = loadTasks();
  
  const taskIndex = tasks.findIndex((t) => t.id === taskId);
  if (taskIndex === -1) {
    return tasks;
  }

  const existing = tasks[taskIndex];
  const logs: ActivityLogItem[] = [...(existing.activityLog || [])];
  
  // Track status changes & completedAt
  let completedAtUpdate = existing.completedAt;
  if (updates.status && updates.status !== existing.status) {
    logs.push({
      id: `act-${Date.now()}-status`,
      action: `Status changed from "${existing.status}" to "${updates.status}"`,
      createdAt: nowStr
    });

    if (updates.status === 'Done') {
      completedAtUpdate = nowStr;
      logs.push({
        id: `act-${Date.now()}-done`,
        action: 'Task marked as completed',
        createdAt: nowStr
      });
    } else if (existing.status === 'Done') {
      completedAtUpdate = undefined;
      logs.push({
        id: `act-${Date.now()}-undone`,
        action: 'Task moved out of completed state',
        createdAt: nowStr
      });
    }
  }

  // Track priority changes
  if (updates.priority && updates.priority !== existing.priority) {
    logs.push({
      id: `act-${Date.now()}-priority`,
      action: `Priority changed from "${existing.priority}" to "${updates.priority}"`,
      createdAt: nowStr
    });
  }

  // Track owner changes
  if (updates.owner !== undefined && updates.owner !== existing.owner) {
    logs.push({
      id: `act-${Date.now()}-owner`,
      action: updates.owner 
        ? `Owner assigned: ${updates.owner}` 
        : 'Task unassigned',
      createdAt: nowStr
    });
  }

  // Track collaborator additions/removals
  if (updates.collaborators && JSON.stringify(updates.collaborators) !== JSON.stringify(existing.collaborators)) {
    logs.push({
      id: `act-${Date.now()}-collab`,
      action: 'Updated collaborators list',
      createdAt: nowStr
    });
  }

  // Track comments additions
  if (updates.comments && updates.comments.length > (existing.comments || []).length) {
    const latestC = updates.comments[updates.comments.length - 1];
    logs.push({
      id: `act-${Date.now()}-comment`,
      action: `New comment added by ${latestC.author || 'Anonymous'}`,
      createdAt: nowStr
    });
  }

  // Track checklist additions/completions
  if (updates.checklist) {
    const oldChecklist = existing.checklist || [];
    const newChecklist = updates.checklist;

    // Detect completions
    newChecklist.forEach((newItem) => {
      const oldItem = oldChecklist.find((o) => o.id === newItem.id);
      if (oldItem && !oldItem.completed && newItem.completed) {
        logs.push({
          id: `act-${Date.now()}-itemcomp-${newItem.id}`,
          action: `Completed checklist item: "${newItem.text}"`,
          createdAt: nowStr
        });
      } else if (oldItem && oldItem.completed && !newItem.completed) {
        logs.push({
          id: `act-${Date.now()}-itemuncomp-${newItem.id}`,
          action: `Uncompleted checklist item: "${newItem.text}"`,
          createdAt: nowStr
        });
      }
    });

    if (newChecklist.length > oldChecklist.length) {
      logs.push({
        id: `act-${Date.now()}-chk-add`,
        action: `Added new checklist item`,
        createdAt: nowStr
      });
    } else if (newChecklist.length < oldChecklist.length) {
      logs.push({
        id: `act-${Date.now()}-chk-del`,
        action: `Deleted checklist item`,
        createdAt: nowStr
      });
    }
  }

  const updatedTask: Task = {
    ...existing,
    ...updates,
    activityLog: logs,
    completedAt: completedAtUpdate,
    updatedAt: nowStr
  };

  tasks[taskIndex] = updatedTask;
  saveTasks(tasks);
  return tasks;
};

export const deleteTask = (taskId: string): Task[] => {
  const tasks = loadTasks();
  const filtered = tasks.filter((t) => t.id !== taskId);
  saveTasks(filtered);
  return filtered;
};
