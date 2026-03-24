import { useContext } from "react";
import TaskContext from "../context/useTask";

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) throw new Error("Must be used inside provider");
  return context;
};
