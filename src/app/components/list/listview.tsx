"use client";

import { useContext, useState, useRef, useEffect, UIEvent } from "react";
import { BsCheckCircle, BsClock, BsExclamationCircle } from "react-icons/bs";
import TaskContext from "@/app/context/useTask";
import PriorityFilter from "../filter/priorityfilter";
import { Priority, Task } from "@/app/types/task";

const ROW_HEIGHT = 50; // height of each row
const BUFFER = 5; // rows above and below viewport

const statusOptions = ["all", "todo", "in-progress", "review", "done"] as const;

export default function ListView() {
  const { state } = useContext(TaskContext);
  const tasks: Task[] = state?.tasks || [];

  const [selectedPriority, setSelectedPriority] = useState<Priority | "">("");
  const [selectedStatus, setSelectedStatus] =
    useState<(typeof statusOptions)[number]>("all");

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  // Filtered tasks based on dropdowns
  const filteredTasks = tasks.filter((task) => {
    const priorityMatch = selectedPriority
      ? task.priority === selectedPriority
      : true;
    const statusMatch =
      selectedStatus === "all" ? true : task.status === selectedStatus;
    return priorityMatch && statusMatch;
  });

  const hasActiveFilters = selectedPriority !== "" || selectedStatus !== "all";

  const clearFilters = () => {
    setSelectedPriority("");
    setSelectedStatus("all");
    if (containerRef.current) containerRef.current.scrollTop = 0;
    setScrollTop(0);
  };

  // Calculate visible rows for virtual scrolling
  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const visibleCount = 10; // number of rows visible in viewport
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(
    filteredTasks.length,
    Math.ceil((scrollTop + visibleCount * ROW_HEIGHT) / ROW_HEIGHT) + BUFFER,
  );

  const topPadding = startIndex * ROW_HEIGHT;
  const bottomPadding = (filteredTasks.length - endIndex) * ROW_HEIGHT;
  const visibleTasks = filteredTasks.slice(startIndex, endIndex);

  const getStatusProps = (status: Task["status"]) => {
    switch (status) {
      case "todo":
        return {
          color: "bg-gray-200 text-gray-800",
          icon: <BsClock className="inline mr-1" />,
        };
      case "in-progress":
        return {
          color: "bg-blue-100 text-blue-800",
          icon: <BsExclamationCircle className="inline mr-1" />,
        };
      case "review":
        return {
          color: "bg-yellow-100 text-yellow-800",
          icon: <BsClock className="inline mr-1" />,
        };
      case "done":
        return {
          color: "bg-green-100 text-green-800",
          icon: <BsCheckCircle className="inline mr-1" />,
        };
      default:
        return { color: "bg-gray-100 text-gray-800", icon: null };
    }
  };

  const getPriorityProps = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return {
          color: "bg-red-100 text-red-800",
          icon: <BsExclamationCircle className="inline mr-1" />,
        };
      case "medium":
        return {
          color: "bg-yellow-100 text-yellow-800",
          icon: <BsClock className="inline mr-1" />,
        };
      case "low":
        return {
          color: "bg-green-100 text-green-800",
          icon: <BsCheckCircle className="inline mr-1" />,
        };
      case "critical":
        return {
          color: "bg-red-200 text-red-900",
          icon: <BsExclamationCircle className="inline mr-1" />,
        };
      default:
        return { color: "bg-gray-100 text-gray-800", icon: null };
    }
  };

  return (
    <div className="p-4 w-full overflow-x-auto">
      {/* FILTERS */}
      <div className="mb-4 flex gap-4 flex-wrap items-center">
        <PriorityFilter
          selectedPriority={selectedPriority}
          onChange={(val) => setSelectedPriority(val as Priority | "")}
        />
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as any)}
          className="px-3 py-2 border rounded-md text-sm bg-white"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s === "all"
                ? "All Status"
                : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-gray-500 hover:text-gray-800 underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="inline-block min-w-150 md:min-w-300 border border-gray-200 rounded">
        {/* HEADER */}
        <div className="grid grid-cols-5 bg-gray-100 p-3 font-semibold text-sm rounded-t sticky top-0 z-10">
          <div>Title</div>
          <div>Status</div>
          <div>Priority</div>
          <div>Assignee</div>
          <div>Due Date</div>
        </div>

        {/* VIRTUALIZED ROWS */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          style={{ height: "500px", overflowY: "auto" }}
        >
          <div style={{ height: topPadding }} />
          {visibleTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white text-center">
              <p className="text-gray-600 font-medium text-base mb-1">
                No tasks match your filters
              </p>
              <p className="text-gray-400 text-sm mb-4">
                Try adjusting or clearing your filters to see results.
              </p>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                Clear filters
              </button>
            </div>
          ) : (
            visibleTasks.map((task, index) => {
              const status = getStatusProps(task.status);
              const priority = getPriorityProps(task.priority);

              return (
                <div
                  key={task.id}
                  className={`grid grid-cols-5 items-center px-4 border-b ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                  style={{ height: ROW_HEIGHT }}
                >
                  <div className="truncate font-medium">{task.title}</div>
                  <div>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${status.color}`}
                    >
                      {status.icon}
                      {task.status}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${priority.color}`}
                    >
                      {priority.icon}
                      {task.priority}
                    </span>
                  </div>
                  <div>{task.assignee}</div>
                  <div>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "-"}
                  </div>
                </div>
              );
            })
          )}
          <div style={{ height: bottomPadding }} />
        </div>
      </div>
    </div>
  );
}
