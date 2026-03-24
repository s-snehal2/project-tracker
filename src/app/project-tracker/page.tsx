"use client";

import { useContext, useEffect, useState } from "react";
import TaskContext from "../context/useTask";
import { generateTasks } from "../utils/generateTask";
import HeaderWithViews from "../header";

export default function ProjectTracker() {
  const { dispatch } = useContext(TaskContext);

  useEffect(() => {
    dispatch({ type: "SET_TASKS", payload: generateTasks(50) });
  }, [dispatch]);

  return <div className="p-4"></div>;
}
