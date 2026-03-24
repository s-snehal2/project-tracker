"use client";

import TaskContext from "@/app/context/useTask";
import { useContext, useMemo, useState } from "react";

export default function Timeline() {
  const { state } = useContext(TaskContext);

  const totalDays = 31; // number of days to show starting today
  const dayWidth = 80;
  const taskNameWidth = 200;

  // ✅ Priority dropdown filter
  const [priorityFilter, setPriorityFilter] = useState<
    "all" | "low" | "medium" | "high" | "critical"
  >("all");

  // Today normalized
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Generate dates for timeline
  const dates: Date[] = useMemo(() => {
    return Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return d;
    });
  }, [today]);

  // Format date like 23-Mar-26
  const formatDate = (d: Date) => {
    const day = d.getDate();
    const month = d.toLocaleString("default", { month: "short" });
    const year = d.getFullYear().toString().slice(-2);
    return `${day}-${month}-${year}`;
  };

  // Priority colors
  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case "low":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-400";
      case "high":
        return "bg-orange-500";
      case "critical":
        return "bg-red-500";
      default:
        return "bg-gray-400";
    }
  };

  // Normalize date
  const normalize = (d: Date) => {
    const newD = new Date(d);
    newD.setHours(0, 0, 0, 0);
    return newD;
  };

  // Filter tasks by priority
  const filteredTasks = state.tasks.filter((task: any) =>
    priorityFilter === "all" ? true : task.priority === priorityFilter,
  );

  // Check if any filter is active
  const hasActiveFilter = priorityFilter !== "all";

  // Clear filter
  const clearFilter = () => setPriorityFilter("all");

  return (
    <div className="p-4 border rounded-lg bg-white overflow-x-auto">
      {/* PRIORITY FILTER DROPDOWN + CLEAR */}
      <div className="mb-4 flex items-center gap-4">
        <select
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(
              e.target.value as "all" | "low" | "medium" | "high" | "critical",
            )
          }
          className="border px-3 py-1 rounded"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        {hasActiveFilter && (
          <button
            onClick={clearFilter}
            className="px-2 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* TIMELINE HEADER */}
      <div className="flex sticky top-0 bg-white z-10 border-b border-gray-200">
        <div
          className="shrink-0 flex items-center justify-center font-semibold border-r border-gray-200"
          style={{ width: taskNameWidth }}
        >
          Task
        </div>
        <div className="flex relative">
          {dates.map((d, i) => {
            const isToday = d.getTime() === today.getTime();
            return (
              <div
                key={i}
                className={`shrink-0 w-28 text-center text-sm border-r border-gray-200 p-1 relative ${
                  isToday
                    ? "bg-blue-500 text-white font-semibold"
                    : "bg-white text-gray-600"
                }`}
              >
                {formatDate(d)}
                {isToday && (
                  <div className="absolute top-0 left-1/2 h-full bg-blue-800 transform -translate-x-1/2" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* TASK ROWS */}
      <div>
        {filteredTasks.map((task: any) => {
          const startDate = task.startDate
            ? normalize(new Date(task.startDate))
            : normalize(new Date(task.dueDate));
          const endDate = normalize(new Date(task.dueDate));

          if (endDate < today) return null;

          const startIndex = dates.findIndex((d) => d >= startDate);
          const endIndex = dates.findIndex((d) => d >= endDate);

          const start = startIndex === -1 ? 0 : startIndex;
          const end = endIndex === -1 ? dates.length - 1 : endIndex;
          const width = Math.max(1, (end - start + 1) * dayWidth);

          return (
            <div
              key={task.id}
              className="flex border-b border-gray-200 h-12 relative"
            >
              {/* Task Name */}
              <div
                className="shrink-0 flex items-center px-2 font-medium truncate border-r border-gray-200"
                style={{ width: taskNameWidth }}
              >
                {task.title}
              </div>

              {/* Timeline Bar */}
              <div className="relative flex-1">
                <div
                  className={`absolute h-6 rounded-lg shadow ${getPriorityColor(
                    task.priority || "low",
                  )}`}
                  style={{
                    left: start * dayWidth,
                    width: width,
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                  title={`${task.title} (${task.priority})`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
