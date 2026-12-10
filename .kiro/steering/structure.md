# Project Structure

Vite + React + TypeScript project. Planned layout:

```
index.html
src/
  main.tsx            # entry, mounts App
  App.tsx             # root: header, TodoForm, FilterBar, TodoList
  types.ts            # Todo, Filter interfaces
  hooks/
    useTodos.ts       # all todo state + operations + localStorage sync (useEffect)
  lib/
    storage.ts        # localStorage adapter (JSON parse/stringify with try/catch)
    filterTodos.ts    # pure filter logic
  components/
    TodoForm.tsx      # input + add button, submit on Enter, validation error
    TodoList.tsx      # renders TodoItem list or empty message
    TodoItem.tsx      # checkbox, inline edit, delete button
    FilterBar.tsx     # all/active/completed buttons with active marker
  styles.css         # single global stylesheet
.kiro/
  specs/todolist-app/   # requirements.md, design.md (source of truth)
  steering/             # these files
```

Conventions:

- One component per file, named exports, PascalCase component files.
- Components receive data and callbacks as props; no direct localStorage access from components.
- Specs in `.kiro/specs/todolist-app/` define behavior; read them before implementing or changing features.
