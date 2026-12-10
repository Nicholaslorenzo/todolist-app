import { describe, it, expect, vi } from "vitest";
import fc from "fast-check";
import { serialize, parse, storage, STORAGE_KEY } from "./storage";
import type { Todo } from "../types";

const todoArb: fc.Arbitrary<Todo> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  text: fc.string({ minLength: 1, maxLength: 50 }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: 2_000_000_000_000 }),
});

const todosArb = fc.array(todoArb, { maxLength: 50 });

describe("storage: example-based", () => {
  it("parse returns [] for null", () => {
    expect(parse(null)).toEqual([]);
  });

  it("parse returns [] for corrupted JSON", () => {
    expect(parse("{not json")).toEqual([]);
  });

  it("parse returns [] for non-array JSON", () => {
    expect(parse('{"id":1}')).toEqual([]);
  });

  it("parse drops invalid entries but keeps valid ones", () => {
    const raw = JSON.stringify([
      { id: "a", text: "valid", completed: false, createdAt: 1 },
      { id: "b" },
      "junk",
    ]);
    expect(parse(raw)).toEqual([
      { id: "a", text: "valid", completed: false, createdAt: 1 },
    ]);
  });
});

describe("storage: property-based", () => {
  // Property 2: round-trip serialization
  it("parse(serialize(todos)) equals todos", () => {
    fc.assert(
      fc.property(todosArb, (todos) => {
        expect(parse(serialize(todos))).toEqual(todos);
      }),
      { numRuns: 100 },
    );
  });

  it("parse never throws and always returns an array for arbitrary strings", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 200 }), (raw) => {
        const result = parse(raw);
        expect(Array.isArray(result)).toBe(true);
      }),
      { numRuns: 100 },
    );
  });
});

describe("storage adapter", () => {
  it("save then load round-trips through localStorage", () => {
    const todos: Todo[] = [
      { id: "1", text: "Beli susu", completed: false, createdAt: 123 },
    ];
    storage.save(todos);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(serialize(todos));
    expect(storage.load()).toEqual(todos);
  });

  it("load returns [] when localStorage is unavailable", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("quota");
    });
    expect(storage.load()).toEqual([]);
    spy.mockRestore();
  });

  it("save does not throw when localStorage write fails", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    expect(() => storage.save([{ id: "1", text: "x", completed: false, createdAt: 1 }])).not.toThrow();
    spy.mockRestore();
  });
});
