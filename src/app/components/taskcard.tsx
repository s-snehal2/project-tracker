"use client";

export default function TaskCard({
  task,
  onDragStart,
  draggingId,
}: {
  task: any;
  onDragStart: (e: React.PointerEvent, id: string) => void;
  draggingId: string | null;
}) {
  const initials = task.assignee
    ?.split(" ")
    .map((w: string) => w[0])
    .join("");

  const isDragging = draggingId === task.id;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "critical":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div
      data-id={task.id}
      onPointerDown={(e) => onDragStart(e, task.id)}
      className={`bg-white p-4 rounded-xl mb-2 shadow cursor-grab transition
        ${isDragging ? "opacity-70 pointer-events-none" : ""}
      `}
    >
      <h3 className="text-sm font-semibold">{task.title}</h3>

      <div className="flex justify-between mt-2">
        <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs">
          {initials}
        </div>

        <span
          className={`text-xs px-2 py-1 rounded ${getPriorityColor(
            task.priority,
          )}`}
        >
          {task.priority}
        </span>
      </div>

      <div className="text-xs text-gray-500 mt-2">
        {new Date(task.dueDate).toDateString()}
      </div>
    </div>
  );
}
