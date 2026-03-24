"use client";

import { createContext, useReducer } from "react";
import { Task } from "../types/task";

type State = { tasks: Task[] };

type Action =
  | { type: "SET_TASKS"; payload: Task[] }
  | { type: "UPDATE_TASK"; payload: { id: string; status: string } }
  | {
      type: "REORDER_TASK";
      payload: { draggedId: string; targetId: string };
    };

const TaskContext = createContext<any>(null);

// ✅ SAFE deterministic data
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();
const lastDay = new Date(year, month + 1, 0).getDate();

const fixedTasks: Task[] = Array.from({ length: 500 }, (_, i) => ({
  id: `task-${i + 1}`,
  title: `Task ${i + 1}`,

  // mixed properly
  status: ["todo", "in-progress", "review", "done"][(i * 5) % 4] as any,

  priority: ["low", "medium", "high", "critical"][(i * 13 + 7) % 4] as any,

  assignee: ["Alice", "Bob", "Charlie", "David", "Eve"][i % 5],

  // current month only
  dueDate: new Date(year, month, ((i * 3) % lastDay) + 1).toISOString(),
}));

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "SET_TASKS":
      return { tasks: action.payload };

    case "UPDATE_TASK":
      return {
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id
            ? { ...t, status: action.payload.status as any }
            : t,
        ),
      };

    case "REORDER_TASK": {
      const { draggedId, targetId } = action.payload;

      const tasks = [...state.tasks];

      const fromIndex = tasks.findIndex((t) => t.id === draggedId);
      const toIndex = tasks.findIndex((t) => t.id === targetId);

      if (fromIndex === -1 || toIndex === -1) return state;

      const [moved] = tasks.splice(fromIndex, 1);
      tasks.splice(toIndex, 0, moved);

      return { tasks };
    }

    default:
      return state;
  }
};

export const TaskProvider = ({ children }: any) => {
  const [state, dispatch] = useReducer(reducer, { tasks: fixedTasks });

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
};

export default TaskContext;
