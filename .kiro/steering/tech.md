# Tech Stack

- **Framework**: React (function components + hooks only, no class components)
- **Build tool**: Vite
- **Language**: TypeScript (strict)
- **Styling**: plain global CSS in one file, responsive breakpoints; no Tailwind, no CSS-in-JS
- **State**: centralized custom hook `useTodos`; no Redux/Zustand/TanStack Query — no external state libraries
- **Persistence**: `localStorage` behind a try/catch adapter (key: `todolist-app:todos`); invalid data yields `[]` without crashing
- **IDs**: `crypto.randomUUID()`; timestamps: `Date.now()`
- **Testing**: Vitest + React Testing Library (example-based UI tests); `fast-check` + Vitest for property-based tests of pure logic (filter, serialize/parse, toggle) with ≥100 iterations

## Common Commands

```bash
npm install        # install dependencies
npm run dev        # start Vite dev server
npm run build      # production build
npm run test       # run Vitest tests (add once scaffolding exists)
```

## Rules

- Validate text with `trim()`: empty input rejected on add (show error), empty edit cancels and keeps old text.
- All logic (add/edit/delete/toggle/filter) lives in `useTodos`; UI components stay presentational.
- Keep pure functions (e.g. `filterTodos`, serialize/parse) separate and testable without React.
