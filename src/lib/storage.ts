import type { Todo } from "../types";

export const STORAGE_KEY = "todolist-app:todos";

function isValidTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.text === "string" &&
    typeof v.completed === "boolean" &&
    typeof v.createdAt === "number"
  );
}

export function serialize(todos: Todo[]): string {
  return JSON.stringify(todos);
}

/** Parse stored JSON; always returns an array, never throws. */
export function parse(raw: string | null): Todo[] {
  if (raw === null) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isValidTodo);
  } catch (err) {
    console.warn("todolist-app: data localStorage tidak valid, mulai kosong", err);
    return [];
  }
}

/** localStorage adapter: safe read/write, tolerates unavailable storage. */
export const storage = {
  load(): Todo[] {
    try {
      return parse(window.localStorage.getItem(STORAGE_KEY));
    } catch (err) {
      console.warn("todolist-app: localStorage tidak tersedia untuk dibaca", err);
      return [];
    }
  },
  save(todos: Todo[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialize(todos));
    } catch (err) {
      console.warn("todolist-app: gagal menyimpan ke localStorage", err);
    }
  },
};
