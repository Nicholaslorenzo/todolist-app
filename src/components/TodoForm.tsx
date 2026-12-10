import { useState, type FormEvent } from "react";

interface TodoFormProps {
  onSubmit: (text: string) => void;
  error: string | null;
  onInputChange: () => void;
}

export function TodoForm({ onSubmit, error, onInputChange }: TodoFormProps) {
  const [text, setText] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(text);
    setText("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="new-todo" className="visually-hidden">
        Todo baru
      </label>
      <input
        id="new-todo"
        type="text"
        value={text}
        placeholder="Apa yang harus dikerjakan?"
        onChange={(e) => {
          setText(e.target.value);
          if (error) onInputChange();
        }}
        autoComplete="off"
      />
      <button type="submit" className="btn-add">
        Tambah
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
