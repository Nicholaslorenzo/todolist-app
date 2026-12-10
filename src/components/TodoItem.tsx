import { useState, type FormEvent } from "react";
import type { Todo } from "../types";

interface TodoItemProps {
  todo: Todo;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export function TodoItem({ todo, onEdit, onDelete, onToggle }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  const startEdit = () => {
    setDraft(todo.text);
    setEditing(true);
  };

  const saveEdit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      // empty edit: keep old text, exit edit mode
      setEditing(false);
      return;
    }
    onEdit(todo.id, trimmed);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="todo-item editing">
        <form className="edit-form" onSubmit={saveEdit}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={`Edit todo: ${todo.text}`}
            autoFocus
          />
          <button type="submit" className="btn-save">
            Simpan
          </button>
          <button
            type="button"
            className="btn-cancel"
            onClick={() => setEditing(false)}
          >
            Batal
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={todo.completed ? "todo-item completed" : "todo-item"}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className={todo.completed ? "todo-text done" : "todo-text"}>
          {todo.text}
        </span>
      </label>
      <div className="todo-actions">
        <button type="button" className="btn-edit" onClick={startEdit}>
          Edit
        </button>
        <button type="button" className="btn-delete" onClick={() => onDelete(todo.id)}>
          Hapus
        </button>
      </div>
    </li>
  );
}
