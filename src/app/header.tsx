"use client";

import { useState } from "react";
import { BsColumns, BsListUl, BsClock } from "react-icons/bs";
import KanbanBoard from "./components/kanban-board/kanbanboard";
import Timeline from "./components/timeline/timeline";
import ListView from "./components/list/listview";

export default function HeaderWithViews() {
  const [activeView, setActiveView] = useState<"kanban" | "list" | "timeline">(
    "kanban",
  );

  const views = [
    { name: "kanban", icon: <BsColumns className="inline-block mr-2" /> },
    { name: "list", icon: <BsListUl className="inline-block mr-2" /> },
    { name: "timeline", icon: <BsClock className="inline-block mr-2" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* HEADER */}
      <div className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Left: Avatar */}
            <div className="flex items-center gap-3">
              <img
                src="/avatar.png"
                alt="User Avatar"
                className="w-10 h-10 rounded-full border border-gray-200 hover:ring-2 hover:ring-blue-500 transition"
              />
              <div>
                <p className="text-gray-800 font-semibold">Snehal Singh</p>
                <p className="text-gray-500 text-sm">Admin</p>
              </div>
            </div>

            {/* Center: Tabs for md and above */}
            <div className="hidden md:flex items-center gap-2">
              {views.map((view) => (
                <button
                  key={view.name}
                  className={`flex items-center px-4 py-2 rounded-lg font-medium transition
                    ${
                      activeView === view.name
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  onClick={() =>
                    setActiveView(view.name as "kanban" | "list" | "timeline")
                  }
                >
                  {view.icon}
                  {view.name.charAt(0).toUpperCase() + view.name.slice(1)}
                </button>
              ))}
            </div>

            {/* Dropdown for sm and below */}
            <div className="md:hidden relative">
              <select
                className="border border-gray-300 rounded-lg p-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={activeView}
                onChange={(e) =>
                  setActiveView(
                    e.target.value as "kanban" | "list" | "timeline",
                  )
                }
              >
                {views.map((view) => (
                  <option key={view.name} value={view.name}>
                    {view.name.charAt(0).toUpperCase() + view.name.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-auto max-w-7xl mx-auto p-4 w-full">
        {activeView === "kanban" && <KanbanBoard />}
        {activeView === "list" && <ListView />}
        {activeView === "timeline" && <Timeline />}
      </div>
    </div>
  );
}
