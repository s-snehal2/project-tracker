"use client";

import { useContext, useEffect, useState, useRef } from "react";
import TaskContext from "@/app/context/useTask";
import TaskCard from "../taskcard";
import PriorityFilter from "../filter/priorityfilter";

const columns = ["todo", "in-progress", "review", "done"];

export default function KanbanBoard() {
  const { state, dispatch } = useContext(TaskContext);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [expandedCols, setExpandedCols] = useState<Record<string, boolean>>({});
  const [selectedPriority, setSelectedPriority] = useState<string>("");

  // Refs to avoid stale closures in pointerup handler
  const draggingIdRef = useRef(draggingId);
  const dragOverColRef = useRef(dragOverCol);

  useEffect(() => {
    draggingIdRef.current = draggingId;
  }, [draggingId]);

  useEffect(() => {
    dragOverColRef.current = dragOverCol;
  }, [dragOverCol]);

  const filteredTasks = selectedPriority
    ? state.tasks.filter((task: any) => task.priority === selectedPriority)
    : state.tasks;

  const handleDragStart = (e: React.PointerEvent, id: string) => {
    e.preventDefault();
    setDraggingId(id);
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    el.style.position = "fixed";
    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    el.style.transform = "translate(-50%, -50%)";
    el.style.zIndex = "1000";
    el.style.pointerEvents = "none";
    el.style.width = `${el.offsetWidth}px`;
    el.style.opacity = "0.8";
  };

  // pointermove — stable, uses ref
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingIdRef.current) return;
      const el = document.querySelector(
        `[data-id="${draggingIdRef.current}"]`,
      ) as HTMLElement;
      if (el) {
        el.style.left = `${e.clientX}px`;
        el.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  // pointerup — stable, uses refs to avoid stale closure
  useEffect(() => {
    const handleUp = () => {
      const currentDraggingId = draggingIdRef.current;
      const currentDragOverCol = dragOverColRef.current;

      if (currentDraggingId && currentDragOverCol) {
        dispatch({
          type: "UPDATE_TASK",
          payload: { id: currentDraggingId, status: currentDragOverCol },
        });
      }

      // Reset dragged element styles
      if (currentDraggingId) {
        const el = document.querySelector(
          `[data-id="${currentDraggingId}"]`,
        ) as HTMLElement;
        if (el) {
          el.style.position = "";
          el.style.zIndex = "";
          el.style.pointerEvents = "";
          el.style.transform = "";
          el.style.left = "";
          el.style.top = "";
          el.style.opacity = "";
          el.style.width = "";
        }
      }

      setDraggingId(null);
      setDragOverCol(null);
    };

    window.addEventListener("pointerup", handleUp);
    return () => window.removeEventListener("pointerup", handleUp);
  }, []); // stable — registers only once

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {/* Priority Filter */}
      <div className="mb-4">
        <PriorityFilter
          selectedPriority={selectedPriority}
          onChange={setSelectedPriority}
        />
      </div>

      {/* Kanban Board  */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const columnTasks = filteredTasks.filter(
            (t: any) => t.status === col,
          );
          const isExpanded = expandedCols[col];
          const visibleTasks = isExpanded
            ? columnTasks
            : columnTasks.slice(0, 5);

          return (
            <div
              key={col}
              data-column={col}
              className={`rounded-xl p-3 transition-all duration-200
                ${dragOverCol === col ? "bg-blue-100 ring-2 ring-blue-400" : "bg-gray-100"}`}
              // Only update dragOverCol when actually dragging
              onPointerEnter={() =>
                draggingIdRef.current && setDragOverCol(col)
              }
              onPointerLeave={() =>
                draggingIdRef.current && setDragOverCol(null)
              }
            >
              {/* Column Header */}
              <h2 className="font-semibold text-gray-700 mb-3 capitalize flex justify-between items-center">
                {col}
                <span className="text-xs bg-gray-300 px-2 py-1 rounded-full">
                  {columnTasks.length}
                </span>
              </h2>
              {visibleTasks.length > 0 ? (
                visibleTasks.map((task: any) => {
                  if (task.id === draggingId) {
                    return (
                      <div
                        key={task.id}
                        className="h-24 mb-3 rounded-xl border-2 border-dashed border-gray-300 bg-gray-100 opacity-40"
                      />
                    );
                  }
                  return (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onDragStart={handleDragStart}
                      draggingId={draggingId}
                    />
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-300 rounded-xl text-gray-400 italic bg-gray-50 p-4">
                  <p className="font-medium text-gray-500">
                    No tasks in this column
                  </p>
                  <p className="text-xs mt-1 text-gray-400">
                    Add a task to get started
                  </p>
                </div>
              )}
              {/* View More / Less */}
              {columnTasks.length > 5 && (
                <button
                  onClick={() =>
                    setExpandedCols((prev) => ({ ...prev, [col]: !prev[col] }))
                  }
                  className="text-blue-500 text-sm mt-2 hover:underline w-full text-center"
                >
                  {isExpanded
                    ? "View Less"
                    : `View More (${columnTasks.length - 5})`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
