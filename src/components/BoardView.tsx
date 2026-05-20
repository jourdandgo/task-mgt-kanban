/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Task, Status } from '../types';
import { KanbanLane } from './KanbanLane';

interface BoardViewProps {
  tasks: Task[];
  onAddTaskClick: (status: Status) => void;
  onEditTaskClick: (task: Task) => void;
  onMoveTask: (taskId: string, newStatus: Status) => void;
}

const LANES: Status[] = ['Backlog', 'To Do', 'In Progress', 'For Review', 'Done'];

export const BoardView: React.FC<BoardViewProps> = ({
  tasks,
  onAddTaskClick,
  onEditTaskClick,
  onMoveTask,
}) => {
  return (
    <div className="flex gap-2.5 items-start">
      {LANES.map((lane) => {
        const laneTasks = tasks.filter((t) => t.status === lane);
        return (
          <KanbanLane
            key={lane}
            status={lane}
            tasks={laneTasks}
            onAddTaskClick={onAddTaskClick}
            onEditTaskClick={onEditTaskClick}
            onMoveTask={onMoveTask}
          />
        );
      })}
    </div>
  );
};
