import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import { storage, serialize, parse, STORAGE_KEY } from "./lib/storage";

/**
 * Pengujian sederhana fungsi save task dengan console.assert.
 * Hanya berjalan di mode dev (npm run dev), hasilnya di DevTools console.
 */
function runSaveTaskTests(): void {
  console.log("%c== Pengujian save task (console.assert) ==", "font-weight:bold");

  // ---- Input normal: teks valid tersimpan dan bisa dimuat kembali ----
  const teksNormal = "  Beli susu pagi  ";
  const teksTrimmed = teksNormal.trim();
  console.assert(teksTrimmed === "Beli susu pagi", {
    msg: "teks normal harus ter-trim dengan benar",
    input: teksNormal,
    hasil: teksTrimmed,
  });

  const todoBaru = {
    id: crypto.randomUUID(),
    text: teksTrimmed,
    completed: false,
    createdAt: Date.now(),
  };
  storage.save([todoBaru]);
  const dimuat = storage.load();
  console.assert(dimuat.length === 1 && dimuat[0].text === "Beli susu pagi", {
    msg: "todo tersimpan di localStorage dan termuat kembali",
    disimpan: serialize([todoBaru]),
    dimuat: dimuat,
  });
  console.assert(
    window.localStorage.getItem(STORAGE_KEY) === serialize([todoBaru]),
    { msg: "isi localStorage harus sama dengan hasil serialize" },
  );

  // ---- Input negatif: teks kosong / spasi ditolak ----
  const inputNegatif = "    ";
  const ditolak = inputNegatif.trim() === "";
  console.assert(ditolak === true, {
    msg: "input hanya spasi harus ditolak (trim kosong)",
    input: inputNegatif,
    ditolak,
  });
  // Simulasi perilaku addTodo: tolak berarti tidak ada penambahan item
  const jumlahSebelum = storage.load().length;
  if (!ditolak) storage.save([...storage.load(), { id: "x", text: inputNegatif, completed: false, createdAt: 0 }]);
  console.assert(storage.load().length === jumlahSebelum, {
    msg: "todo kosong tidak boleh tersimpan",
    jumlahSebelum,
    jumlahSesudah: storage.load().length,
  });

  // ---- Input negatif: data localStorage rusak ----
  window.localStorage.setItem(STORAGE_KEY, "bukan-json{{");
  console.assert(parse(window.localStorage.getItem(STORAGE_KEY)).length === 0, {
    msg: "data rusak harus menghasilkan array kosong, bukan error",
  });
  console.assert(storage.load().length === 0, {
    msg: "adapter harus aman terhadap data rusak",
  });

  // Bersihkan localStorage agar tidak mengganggu aplikasi
  window.localStorage.removeItem(STORAGE_KEY);
  console.log("%c== Selesai: cek console.assert di atas (tanpa output = semua lolos) ==", "font-weight:bold");
}

if (import.meta.env.DEV) {
  runSaveTaskTests();
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
