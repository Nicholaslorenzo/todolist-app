import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { STORAGE_KEY, serialize } from "../lib/storage";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

async function addTodo(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(screen.getByPlaceholderText("Apa yang harus dikerjakan?"), text);
  await user.click(screen.getByRole("button", { name: "Tambah" }));
}

describe("App: adding todos (Req 1)", () => {
  it("adds a todo via form submit", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Belajar Vitest");
    expect(screen.getByText("Belajar Vitest")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("adds a todo when pressing Enter", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByPlaceholderText("Apa yang harus dikerjakan?"), "Enter saja{Enter}");
    expect(screen.getByText("Enter saja")).toBeInTheDocument();
  });

  it("rejects empty/whitespace input and shows validation error", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByPlaceholderText("Apa yang harus dikerjakan?"), "   ");
    await user.click(screen.getByRole("button", { name: "Tambah" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Todo tidak boleh kosong");
    expect(screen.getByText("Belum ada todo.")).toBeInTheDocument();
  });

  it("clears the error when the user types again", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByPlaceholderText("Apa yang harus dikerjakan?"), " ");
    await user.click(screen.getByRole("button", { name: "Tambah" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText("Apa yang harus dikerjakan?"), "x");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("App: display (Req 2)", () => {
  it("shows empty message when there are no todos", () => {
    render(<App />);
    expect(screen.getByText("Belum ada todo.")).toBeInTheDocument();
  });

  it("shows empty message when filter result is empty", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Tugas aktif");
    await user.click(screen.getByRole("button", { name: /Selesai/ }));
    expect(screen.getByText("Belum ada todo.")).toBeInTheDocument();
  });
});

describe("App: editing (Req 3)", () => {
  it("edits todo text through inline mode", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Beljar typo");
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const input = screen.getByLabelText(/Edit todo:/i);
    await user.clear(input);
    await user.type(input, "Belajar tanpa typo");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(screen.getByText("Belajar tanpa typo")).toBeInTheDocument();
  });

  it("cancels edit with empty text and keeps old text", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Teks asli");
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const input = screen.getByLabelText(/Edit todo:/i);
    await user.clear(input);
    await user.type(input, "   ");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(screen.getByText("Teks asli")).toBeInTheDocument();
  });
});

describe("App: toggle (Req 4)", () => {
  it("marks a todo as completed and strikes it through", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Kerjakan tugas");
    const item = screen.getByText("Kerjakan tugas").closest("li")!;
    await user.click(within(item).getByRole("checkbox"));
    expect(screen.getByText("Kerjakan tugas")).toHaveClass("done");
    expect(within(item).getByRole("checkbox")).toBeChecked();
  });
});

describe("App: delete (Req 5)", () => {
  it("deletes a todo from the list", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Hapus aku");
    await user.click(screen.getByRole("button", { name: "Hapus" }));
    expect(screen.queryByText("Hapus aku")).not.toBeInTheDocument();
    expect(screen.getByText("Belum ada todo.")).toBeInTheDocument();
  });
});

describe("App: filter (Req 6)", () => {
  it("filters list and marks the active filter", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Aktif 1");
    await addTodo(user, "Aktif 2");
    const doneItem = screen.getByText("Aktif 2").closest("li")!;
    await user.click(within(doneItem).getByRole("checkbox"));

    await user.click(screen.getByRole("button", { name: /Aktif \(\d/ }));
    expect(screen.getByText("Aktif 1")).toBeInTheDocument();
    expect(screen.queryByText("Aktif 2")).not.toBeInTheDocument();
    const activeBtn = screen.getByRole("button", { name: /Aktif \(\d/ });
    expect(activeBtn).toHaveClass("active");
    expect(activeBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Selesai \(\d/ }));
    expect(screen.queryByText("Aktif 1")).not.toBeInTheDocument();
    expect(screen.getByText("Aktif 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Selesai \(\d/ })).toHaveClass("active");

    const allBtn = screen.getByRole("button", { name: /Semua \(\d/ });
    await user.click(allBtn);
    expect(screen.getByText("Aktif 1")).toBeInTheDocument();
    expect(screen.getByText("Aktif 2")).toBeInTheDocument();
    expect(allBtn).toHaveClass("active");
    expect(allBtn).toHaveAttribute("aria-pressed", "true");
  });
});

describe("App: persistence (Req 7)", () => {
  it("saves todos to localStorage on change", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, "Persisten");
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBe("Persisten");
  });

  it("loads valid todos from localStorage on mount", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      serialize([{ id: "1", text: "Dari storage", completed: false, createdAt: 1 }]),
    );
    render(<App />);
    expect(screen.getByText("Dari storage")).toBeInTheDocument();
  });

  it("starts empty when localStorage is corrupted", () => {
    window.localStorage.setItem(STORAGE_KEY, "not-json{{");
    render(<App />);
    expect(screen.getByText("Belum ada todo.")).toBeInTheDocument();
  });
});
