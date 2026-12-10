# TodoList App

Aplikasi todolist satu pengguna (single-user) berbasis web untuk melacak tugas sehari-hari. Antarmuka berbahasa Indonesia. Seluruh data tersimpan di `localStorage` peramban sehingga daftar tugas tetap ada setelah halaman dimuat ulang. Tidak ada backend, tidak ada login, dan tidak ada dependensi eksternal saat runtime — proyek ini sengaja dibuat minimal.

Spesifikasi resmi (kebutuhan dan desain) berada di `.kiro/specs/todolist-app/`.

## Fitur Utama

- **Tambah tugas** — input teks dengan tombol tambah; teks dipangkas (`trim()`) dan input kosong ditolak dengan pesan error.
- **Edit teks tugas** — edit langsung (inline) pada setiap item; hasil edit yang kosong membatalkan perubahan dan mempertahankan teks lama.
- **Hapus tugas** — tombol hapus pada setiap item.
- **Tandai selesai** — kotak centang untuk mengubah status tugas.
- **Filter tugas** — tampilkan semua / aktif / selesai, dengan penanda filter aktif dan jumlah tugas per kategori.
- **Persistensi otomatis** — setiap perubahan langsung disinkronkan ke `localStorage` (kunci: `todolist-app:todos`); data rusak diperikan sebagai daftar kosong tanpa membuat aplikasi crash.
- **Pengujian lengkap** — contoh pengujian UI (React Testing Library) dan pengujian berbasis properti (`fast-check`) untuk logika murni: filter, serialisasi/parse, dan toggle.

## Cara Instalasi dan Menjalankan Proyek

### Prasyarat

- Node.js (disarankan versi 18 atau lebih baru)
- npm

### Instalasi

```bash
npm install
```

### Menjalankan Mode Pengembangan

```bash
npm run dev
```

Vite akan menjalankan server pengembangan (default `http://localhost:5173`).

### Build Produksi

```bash
npm run build
```

Hasil build berada di folder `dist/`. Untuk melihat pratinjau hasil build:

```bash
npm run preview
```

### Menjalankan Pengujian

```bash
npm test
```

## Struktur Folder

```
index.html
src/
  main.tsx                 # titik masuk, mem mount App
  App.tsx                  # root: header, TodoForm, FilterBar, TodoList
  types.ts                 # interface Todo dan Filter
  styles.css               # satu stylesheet global
  vite-env.d.ts
  hooks/
    useTodos.ts            # seluruh state + operasi tugas + sinkronisasi localStorage
    useTodos.test.tsx
  lib/
    storage.ts             # adapter localStorage (JSON parse/stringify dengan try/catch)
    filterTodos.ts         # logika filter murni
    todoOps.ts             # operasi murni: toggle, edit, delete
    *.test.ts
  components/
    TodoForm.tsx           # input + tombol tambah, submit saat Enter, tampilkan error
    TodoList.tsx           # merender daftar TodoItem atau pesan kosong
    TodoItem.tsx           # checkbox, edit inline, tombol hapus
    FilterBar.tsx          # tombol semua/aktif/selesai dengan penanda aktif
  tests/
    App.test.tsx           # pengujian UI end-to-end
    setup.ts               # setup Vitest + Testing Library
.kiro/
  specs/todolist-app/      # requirements.md, design.md (sumber kebenaran)
  steering/                # aturan proyek
```

## Teknologi yang Digunakan

- **React 18** — function component + hooks, tanpa class component.
- **TypeScript** (strict) — bahasa utama, tipedata kuat pada seluruh modul.
- **Vite 5** — build tool dan server pengembangan.
- **CSS global** — satu berkas stylesheet dengan breakpoint responsif; tanpa Tailwind atau CSS-in-JS.
- **State** — custom hook `useTodos` terpusat; tanpa Redux/Zustand/TanStack Query.
- **Vitest + React Testing Library** — pengujian berbasis contoh.
- **fast-check** — pengujian berbasis properti untuk fungsi murni (minim 100 iterasi).
- **localStorage** — penyimpanan lewat adapter dengan `try/catch`.
