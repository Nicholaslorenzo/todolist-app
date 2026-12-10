import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTodos } from "./useTodos";
import { STORAGE_KEY, serialize } from "../lib/storage";
import type { Todo } from "../types";

function seedStorage(todos: Todo[]) {
  window.localStorage.setItem(STORAGE_KEY, serialize(todos));
}

const sample: Todo[] = [
  { id: "1", text: "Belajar React", completed: false, createdAt: 100 },
  { id: "2", text: "Beli susu", completed: true, createdAt: 200 },
];

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe("useTodos hook", () => {
  it("starts with an empty list and no error", () => {
    const { result } = renderHook(() => useTodos());
    expect(result.current.todos).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("loads todos from localStorage on init", () => {
    seedStorage(sample);
    const { result } = renderHook(() => useTodos());
    expect(result.current.todos).toEqual(sample);
  });

  it("returns [] when localStorage is corrupted", () => {
    window.localStorage.setItem(STORAGE_KEY, "corrupted{");
    const { result } = renderHook(() => useTodos());
    expect(result.current.todos).toEqual([]);
  });

  it("addTodo adds a trimmed todo and persists it", () => {
    const { result } = renderHook(() => useTodos());
    act(() => result.current.addTodo("  Tugas baru  "));
    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe("Tugas baru");
    expect(result.current.todos[0].completed).toBe(false);
    expect(typeof result.current.todos[0].id).toBe("string");
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(stored).toEqual(result.current.todos);
  });

  it("addTodo rejects empty/whitespace text and sets error", () => {
    const { result } = renderHook(() => useTodos());
    act(() => result.current.addTodo("   "));
    expect(result.current.todos).toEqual([]);
    expect(result.current.error).toBe("Todo tidak boleh kosong");
    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it("editTodo updates text; empty edit is a no-op", () => {
    seedStorage(sample);
    const { result } = renderHook(() => useTodos());
    act(() => result.current.editTodo("1", "Belajar TypeScript"));
    expect(result.current.todos[0].text).toBe("Belajar TypeScript");
    act(() => result.current.editTodo("1", "   "));
    expect(result.current.todos[0].text).toBe("Belajar TypeScript");
  });

  it("toggleTodo flips completion and persists", () => {
    seedStorage(sample);
    const { result } = renderHook(() => useTodos());
    act(() => result.current.toggleTodo("1"));
    expect(result.current.todos.find((t) => t.id === "1")!.completed).toBe(true);
    act(() => result.current.toggleTodo("1"));
    expect(result.current.todos.find((t) => t.id === "1")!.completed).toBe(false);
  });

  it("deleteTodo removes the item", () => {
    seedStorage(sample);
    const { result } = renderHook(() => useTodos());
    act(() => result.current.deleteTodo("2"));
    expect(result.current.todos.map((t) => t.id)).toEqual(["1"]);
  });

  it("setFilter drives filteredTodos", () => {
    seedStorage(sample);
    const { result } = renderHook(() => useTodos());
    act(() => result.current.setFilter("active"));
    expect(result.current.filteredTodos.map((t) => t.id)).toEqual(["1"]);
    act(() => result.current.setFilter("completed"));
    expect(result.current.filteredTodos.map((t) => t.id)).toEqual(["2"]);
    act(() => result.current.setFilter("all"));
    expect(result.current.filteredTodos).toHaveLength(2);
  });

  it("re-mounting the hook reloads state from localStorage (persistence)", () => {
    seedStorage(sample);
    const first = renderHook(() => useTodos());
    act(() => first.result.current.addTodo("Persisten"));
    const second = renderHook(() => useTodos());
    expect(second.result.current.todos).toHaveLength(3);
    expect(second.result.current.todos[0].text).toBe("Persisten");
  });
});
