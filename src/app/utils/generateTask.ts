import { Task } from "../types/task";

export const generateTasks = (count = 500): Task[] => {
  const statuses = ["todo", "in-progress", "review", "done"] as const;
  const priorities = ["low", "medium", "high", "critical"] as const;
  const assignees = ["Alice", "Bob", "Charlie", "David", "Eve"];

  return Array.from({ length: count }, (_, i) => {
    const dueDate = new Date(
      Date.now() + Math.random() * 7 * 86400000, // up to 7 days from now
    );

    return {
      id: `task-${i + 1}`,
      title: `Task ${i + 1}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      assignee: assignees[i % assignees.length],
      dueDate: dueDate.toISOString(),
    };
  });
};
