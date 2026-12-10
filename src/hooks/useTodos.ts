import { useEffect, useMemo, useState } from "react";
import type { Filter, Todo } from "../types";
import { filterTodos } from "../lib/filterTodos";
import { storage } from "../lib/storage";
import { toggleTodoPure, editTodoPure, deleteTodoPure } from "../lib/todoOps";

export interface UseTodosResult {
  todos: Todo[];
  filteredTodos: Todo[];
  filter: Filter;
  error: string | null;
  addTodo: (text: string) => void;
  editTodo: (id: string, text: string) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  setFilter: (f: Filter) => void;
  clearError: () => void;
}

export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>(() => storage.load());
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    storage.save(todos);
  }, [todos]);

  const filteredTodos = useMemo(() => filterTodos(todos, filter), [todos, filter]);

  const addTodo = (text: string): void => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Todo tidak boleh kosong");
      return;
    }
    setError(null);
    setTodos((prev) => [
      { id: crypto.randomUUID(), text: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
  };

  const editTodo = (id: string, text: string): void => {
    const trimmed = text.trim();
    if (!trimmed) return; // empty edit: keep old text
    setTodos((prev) => editTodoPure(prev, id, trimmed));
  };

  const deleteTodo = (id: string): void => {
    setTodos((prev) => deleteTodoPure(prev, id));
  };

  const toggleTodo = (id: string): void => {
    setTodos((prev) => toggleTodoPure(prev, id));
  };

  return {
    todos,
    filteredTodos,
    filter,
    error,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodo,
    setFilter,
    clearError: () => setError(null),
  };
}
