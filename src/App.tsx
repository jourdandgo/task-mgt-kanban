/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { Filters } from './components/Filters';
import { ViewSwitcher } from './components/ViewSwitcher';
import { BoardView } from './components/BoardView';
import { TableView } from './components/TableView';
import { CalendarView } from './components/CalendarView';
import { MyTasksView } from './components/MyTasksView';
import { DashboardView } from './components/DashboardView';
import { TaskModal } from './components/TaskModal';
import { Task, Status, BoardFilters, BoardMetrics, Comment, ActiveView } from './types';
import { loadTasks, saveTasks, createTask, updateTask, deleteTask } from './utils/dataService';
import { getDueState } from './utils/dateUtils';
import { AVAILABLE_OWNERS } from './initialData';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('Board');

  // Filters State
  const [filters, setFilters] = useState<BoardFilters>({
    search: '',
    owner: '',
    project: '',
    priority: '',
    status: '',
    label: '',
    showOverdueOnly: false,
    showDueThisWeek: false,
    unassignedOnly: false,
  });

  // Modal controller
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    task?: Task;
    initialStatus?: Status;
  }>({
    isOpen: false,
  });

  // Synchronize dynamic lists of tasks on initialization
  useEffect(() => {
    const loaded = loadTasks();
    setTasks(loaded);
    setIsLoaded(true);
  }, []);

  // Update Filters wrapper
  const handleFilterChange = (updated: BoardFilters) => {
    setFilters(updated);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      owner: '',
      project: '',
      priority: '',
      status: '',
      label: '',
      showOverdueOnly: false,
      showDueThisWeek: false,
      unassignedOnly: false,
    });
  };

  // Master Filter Application
  const filteredTasks = useMemo(() => {
    const todayTime = new Date('2026-05-20T00:00:00Z').getTime();

    return tasks.filter((task) => {
      // 1. Search by title / description
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const tMatches = task.title.toLowerCase().includes(q);
        const dMatches = (task.description || '').toLowerCase().includes(q);
        if (!tMatches && !dMatches) return false;
      }

      // 2. Owner
      if (filters.owner && task.owner !== filters.owner) {
        return false;
      }

      // 3. Project
      if (filters.project && task.project !== filters.project) {
        return false;
      }

      // 4. Priority
      if (filters.priority && task.priority !== filters.priority) {
        return false;
      }

      // 5. Status
      if (filters.status && task.status !== filters.status) {
        return false;
      }

      // 6. Label tag
      if (filters.label && (!task.labels || !task.labels.includes(filters.label))) {
        return false;
      }

      // 7. Overdue Only
      if (filters.showOverdueOnly) {
        if (task.status === 'Done' || !task.dueDate) return false;
        const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
        if (dueTime >= todayTime) return false;
      }

      // 8. Due This Week range
      if (filters.showDueThisWeek) {
        if (task.status === 'Done' || !task.dueDate) return false;
        const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
        const diffMs = dueTime - todayTime;
        const withinWeek = diffMs >= 0 && diffMs <= 7 * 24 * 60 * 60 * 1000;
        if (!withinWeek) return false;
      }

      // 9. Unassigned Only
      if (filters.unassignedOnly) {
        if (task.owner && task.owner.trim() !== '') return false;
      }

      return true;
    });
  }, [tasks, filters]);

  // Summarize dynamic owners inside system filters
  const dynamicActiveOwners = useMemo(() => {
    const list = new Set<string>();
    AVAILABLE_OWNERS.forEach((o) => list.add(o));
    tasks.forEach((t) => {
      if (t.owner && t.owner.trim() !== '') {
        list.add(t.owner);
      }
    });
    return Array.from(list).sort();
  }, [tasks]);

  // Master KPI Header statistics counts
  const metrics = useMemo<BoardMetrics>(() => {
    const todayTime = new Date('2026-05-20T00:00:00Z').getTime();

    let overdueCount = 0;
    let urgentCount = 0;
    let completedCount = 0;
    let weekDueCount = 0;
    let unassignedCount = 0;
    let reviewCount = 0;
    let checklistTotal = 0;
    let checklistCompleted = 0;

    tasks.forEach((task) => {
      // Completed tracker
      if (task.status === 'Done') {
        completedCount++;
      } else {
        // Overdue (exclude completed)
        if (task.dueDate) {
          const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
          if (dueTime < todayTime) {
            overdueCount++;
          }
        }
        // Urgent priority (exclude completed)
        if (task.priority === 'Urgent') {
          urgentCount++;
        }
      }

      // Due week tracker (next 7 days, uncompleted)
      if (task.status !== 'Done' && task.dueDate) {
        const dueTime = new Date(`${task.dueDate}T00:00:00Z`).getTime();
        const diff = dueTime - todayTime;
        if (diff >= 0 && diff <= 7 * 24 * 65 * 60 * 1000) {
          weekDueCount++;
        }
      }

      // Unassigned
      if (!task.owner || task.owner.trim() === '') {
        unassignedCount++;
      }

      // Review
      if (task.status === 'For Review') {
        reviewCount++;
      }

      // Checklist Completion Average calculations
      if (task.checklist && task.checklist.length > 0) {
        checklistTotal += task.checklist.length;
        checklistCompleted += task.checklist.filter((c) => c.completed).length;
      }
    });

    const avgComplete = checklistTotal > 0 ? Math.round((checklistCompleted / checklistTotal) * 100) : 0;

    return {
      total: tasks.length,
      completed: completedCount,
      overdue: overdueCount,
      urgent: urgentCount,
      dueThisWeek: weekDueCount,
      unassigned: unassignedCount,
      stuckInReview: reviewCount,
      avgChecklistCompletion: avgComplete,
    };
  }, [tasks]);

  // Actions / Handlers

  // Native drag column updates or direct status updates
  const handleMoveTask = (taskId: string, newStatus: Status) => {
    const updated = updateTask(taskId, { status: newStatus });
    setTasks(updated);

    // Sync modal state if open for matching task
    if (modalState.isOpen && modalState.task?.id === taskId) {
      setModalState((prev) => ({
        ...prev,
        task: updated.find((val) => val.id === taskId),
      }));
    }
  };

  const handleOpenAddModal = (status: Status) => {
    setModalState({
      isOpen: true,
      initialStatus: status,
    });
  };

  const handleOpenEditModal = (task: Task) => {
    setModalState({
      isOpen: true,
      task: task,
    });
  };

  const handleCloseModal = () => {
    setModalState({
      isOpen: false,
    });
  };

  // Create or commit modal updates using server/dataService methods
  const handleSaveModalTask = (taskData: Partial<Task>) => {
    if (modalState.task) {
      // Edit mode
      const updated = updateTask(modalState.task.id, taskData);
      setTasks(updated);
    } else {
      // Create mode
      createTask(taskData);
      const loaded = loadTasks();
      setTasks(loaded);
    }
    handleCloseModal();
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = deleteTask(taskId);
    setTasks(updated);
    handleCloseModal();
  };

  const handleAddComment = (taskId: string, commentText: string, author: string) => {
    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;

    const existingTask = tasks[taskIndex];
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      text: commentText,
      author: author,
      createdAt: new Date().toISOString(),
    };

    const updatedComments = [...(existingTask.comments || []), newComment];
    const updated = updateTask(taskId, { comments: updatedComments });
    setTasks(updated);

    // Sync state for open tasks modal immediately
    if (modalState.isOpen && modalState.task?.id === taskId) {
      setModalState((prev) => ({
        ...prev,
        task: updated.find((val) => val.id === taskId),
      }));
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-3 border-slate-200 border-t-indigo-600" />
          <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Initializing team workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/40 flex flex-col antialiased">
      {/* Header View */}
      <Header metrics={metrics} />

      {/* View Switcher Controls */}
      <ViewSwitcher activeView={activeView} onViewChange={setActiveView} />

      {/* Primary filter bar (Applied layout criteria stays persistent across switches) */}
      <Filters
        filters={filters}
        onChange={handleFilterChange}
        availableOwners={dynamicActiveOwners}
        onReset={handleResetFilters}
      />

      {/* Core views layout */}
      <main className="flex-1 p-3.5 overflow-x-auto">
        {activeView === 'Board' && (
          <BoardView
            tasks={filteredTasks}
            onAddTaskClick={handleOpenAddModal}
            onEditTaskClick={handleOpenEditModal}
            onMoveTask={handleMoveTask}
          />
        )}

        {activeView === 'Table' && (
          <TableView tasks={filteredTasks} onTaskClick={handleOpenEditModal} />
        )}

        {activeView === 'Calendar' && (
          <CalendarView tasks={filteredTasks} onTaskClick={handleOpenEditModal} />
        )}

        {activeView === 'MyTasks' && (
          <MyTasksView tasks={tasks} onTaskClick={handleOpenEditModal} />
        )}

        {activeView === 'Dashboard' && (
          <DashboardView tasks={tasks} onViewChange={setActiveView} />
        )}
      </main>

      {/* Active task modal detail panel */}
      <TaskModal
        task={modalState.task}
        isOpen={modalState.isOpen}
        initialStatus={modalState.initialStatus}
        onClose={handleCloseModal}
        onSave={handleSaveModalTask}
        onDelete={handleDeleteTask}
        onAddComment={handleAddComment}
      />

      {/* Footer statistics branding node */}
      <footer className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
        Task Board Engine v2.0 • Autosaved to Local Browser Cache
      </footer>
    </div>
  );
}
