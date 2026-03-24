"use client";
import { FC } from "react";

interface PriorityFilterProps {
  selectedPriority: string;
  onChange: (priority: string) => void;
}

const priorityOptions = ["low", "medium", "high", "critical"];

const PriorityFilter: FC<PriorityFilterProps> = ({
  selectedPriority,
  onChange,
}) => {
  return (
    <select
      className="p-2 border rounded bg-white text-gray-700"
      value={selectedPriority}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All Priorities</option>
      {priorityOptions.map((p) => (
        <option key={p} value={p}>
          {p.charAt(0).toUpperCase() + p.slice(1)}
        </option>
      ))}
    </select>
  );
};

export default PriorityFilter;
