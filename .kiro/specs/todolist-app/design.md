# Design Document

## Overview

Aplikasi todolist frontend satu pengguna berbasis React + Vite + TypeScript dengan penyimpanan localStorage. Arsitektur sederhana: satu root component yang membungkus beberapa presentational components, dengan state terpusat via custom hook. Styling menggunakan CSS biasa (satu file global) agar sederhana dan tanpa dependensi tambahan.

## Key Decisions

1. **State terpusat di custom hook `useTodos`** — semua operasi (add, edit, delete, toggle, filter) di satu tempat, mudah diuji.
2. **localStorage sebagai single source of truth saat load** — disinkronkan pada setiap perubahan state melalui `useEffect`.
3. **Tanpa library eksternal** (tidak ada Redux, TanStack Query, dsb.) — scope kecil, YAGNI.
4. **CSS murni dengan responsive breakpoints** — tanpa Tailwind/CI agar build ringan.
5. **Validasi teks dengan trim** — teks kosong/spasi ditolak saat tambah, dan edit dibatalkan.

## Architecture

```mermaid
flowchart TD
  A[App] --> B[useTodos Hook]
  B --> C[localStorage Adapter]
  B --> D[TodoForm]
  B --> E[TodoList]
  B --> F[FilterBar]
  E --> G[TodoItem]
```

- `App` merender header, `TodoForm`, `FilterBar`, dan `TodoList`.
- `useTodos` mengelola state `todos`, `filter`, dan error validasi; menghitung `filteredTodos`.
- Adapter localStorage membungkus `JSON.parse`/`stringify` dengan try/catch.

## Components and Interfaces

```typescript
// types.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type Filter = "all" | "active" | "completed";

// useTodos.ts
export function useTodos(): {
  todos: Todo[];
  filteredTodos: Todo[];
  filter: Filter;
  error: string | null;
  addTodo(text: string): void;
  editTodo(id: string, text: string): void;
  deleteTodo(id: string): void;
  toggleTodo(id: string): void;
  setFilter(f: Filter): void;
};

// Komponen UI
<TodoForm onSubmit={addTodo} error={error} />
<FilterBar filter={filter} onChange={setFilter} counts={...} />
<TodoList todos={filteredTodos} onEdit={editTodo} onDelete={deleteTodo} onToggle={toggleTodo} />
<TodoItem todo={todo} onEdit={...} onDelete={...} onToggle={...} />
```

- `TodoForm`: input teks + tombol tambah; submit saat Enter; menampilkan error validasi.
- `TodoItem`: checkbox toggle, teks (dengan mode edit inline), tombol edit dan hapus; teks selesai diberi gaya dicoret.
- `FilterBar`: tiga tombol filter; tombol aktif diberi penanda visual.
- `TodoList`: merender daftar `TodoItem`, atau pesan kosong jika tidak ada item (termasuk saat filter menghasilkan kosong).

## Data Models

```typescript
interface Todo {
  id: string;        // crypto.randomUUID()
  text: string;      // non-kosong setelah trim
  completed: boolean;
  createdAt: number; // Date.now()
}

// localStorage key
const STORAGE_KEY = "todolist-app:todos";

// format tersimpan
Todo[] // JSON array
```

## Error Handling

- **Tambah dengan teks kosong**: set error "Todo tidak boleh kosong", tampilkan di bawah input, bersihkan saat input berubah.
- **Edit dengan teks kosong**: batalkan edit, kembalikan teks lama, keluar dari mode edit.
- **localStorage rusak/tidak valid**: try/catch di adapter; kembalikan `[]` dan log warning ke console.
- **localStorage penuh/tidak tersedia**: try/catch pada penulisan; aplikasi tetap berjalan di memori.

## Testing Strategy

Unit test (Vitest + React Testing Library) untuk komponen dan hook, karena perilaku didominasi UI CRUD dan side-effect (localStorage), bukan kandidat property-based testing yang kuat. Strategi yang dipakai:

- **Unit/contoh (example-based)**: add valid/invalid, edit valid/invalid, toggle, delete, tiap mode filter, load dari localStorage, localStorage rusak, pesan kosong.
- **Integrasi**: alur lengkap — tambah beberapa todo, toggle satu, filter "aktif" hanya menampilkan sisanya; reload hook membaca localStorage yang benar.
- **Round-trip manual via test**: simpan → muat kembali → list sama (dibahas di bawah sebagai kandidat property).

Property-based testing digunakan untuk pure logic; rincian properti ada di bagian Correctness Properties di bawah.

## Correctness Properties

Property-based testing dipakai untuk pure logic (filter, serialisasi, toggle). Semua properti diuji dengan `fast-check` + Vitest, minimal 100 iterasi.

### Property 1: Konsistensi filter

Untuk semua daftar todo dan setiap nilai filter `f`, `filterTodos(todos, f)` menghasilkan tepat item-item yang memenuhi predikat `f` (tanpa item liar, tanpa item hilang).

**Validates: Requirements 6.1, 6.2, 6.3**

### Property 2: Round-trip serialisasi localStorage

Untuk semua daftar todo valid: `parse(serialize(todos)) === todos` (kesetaraan struktural). Dan untuk input string arbitrer (termasuk rusak), `parse` tidak pernah melempar error — selalu mengembalikan array (kosong jika tidak valid).

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 3: Idempotence dan inversi toggle/edit

Untuk semua daftar todo dan id valid: `toggle(toggle(todos, id))` sama dengan `todos` semula; `edit(todos, id, textLama)` tidak mengubah daftar.

**Validates: Requirements 3.1, 4.1**

### Distribusi kriteria lain

- Example-based UI tests: 1.1, 2.1, 3.1, 5.1, 6.4, 7.1, 7.2
- Edge cases: 1.2, 2.2, 3.2
- Smoke/manual: 8.1
