import { useTodos } from "./hooks/useTodos";
import { TodoForm } from "./components/TodoForm";
import { FilterBar } from "./components/FilterBar";
import { TodoList } from "./components/TodoList";
import type { Filter } from "./types";

export default function App() {
  const {
    todos,
    filteredTodos,
    filter,
    error,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodo,
    setFilter,
    clearError,
  } = useTodos();

  const counts: Record<Filter, number> = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>TodoList</h1>
        <p className="subtitle">Catat, kerjakan, selesaikan.</p>
      </header>

      <main className="app-main">
        <TodoForm onSubmit={addTodo} error={error} onInputChange={clearError} />
        <FilterBar filter={filter} onChange={setFilter} counts={counts} />
        <TodoList
          todos={filteredTodos}
          onEdit={editTodo}
          onDelete={deleteTodo}
          onToggle={toggleTodo}
        />
      </main>

      <footer className="app-footer">
        <p>
          {counts.active} tugas aktif dari {counts.all} total
        </p>
      </footer>
    </div>
  );
}
