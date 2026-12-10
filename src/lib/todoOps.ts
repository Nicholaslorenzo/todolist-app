import type { Todo } from "../types";

export function toggleTodoPure(todos: Todo[], id: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
}

export function editTodoPure(todos: Todo[], id: string, text: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, text } : t));
}

export function deleteTodoPure(todos: Todo[], id: string): Todo[] {
  return todos.filter((t) => t.id !== id);
}
