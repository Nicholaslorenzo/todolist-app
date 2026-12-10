import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { toggleTodoPure, editTodoPure, deleteTodoPure } from "./todoOps";
import type { Todo } from "../types";

const todoArb: fc.Arbitrary<Todo> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  text: fc.string({ minLength: 1, maxLength: 50 }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: 2_000_000_000_000 }),
});

// Lists with unique ids (id assigned by index) so operations target exactly one item.
const stateArb = fc
  .array(todoArb, { minLength: 1, maxLength: 30 })
  .chain((todos) => {
    const withIds = todos.map((t, i) => ({ ...t, id: `id-${i}` }));
    return fc.record({
      todos: fc.constant(withIds),
      id: fc.constantFrom(...withIds.map((t) => t.id)),
    });
  });

// Property 3: idempotence/inversion of toggle and identity of edit
describe("todoOps: property-based", () => {
  it("toggle(toggle(todos, id)) equals todos", () => {
    fc.assert(
      fc.property(stateArb, ({ todos, id }) => {
        expect(toggleTodoPure(toggleTodoPure(todos, id), id)).toEqual(todos);
      }),
      { numRuns: 100 },
    );
  });

  it("edit(todos, id, oldText) does not change the list", () => {
    fc.assert(
      fc.property(stateArb, ({ todos, id }) => {
        const oldText = todos.find((t) => t.id === id)!.text;
        expect(editTodoPure(todos, id, oldText)).toEqual(todos);
      }),
      { numRuns: 100 },
    );
  });

  it("edit changes only the target item's text", () => {
    fc.assert(
      fc.property(
        stateArb,
        fc.string({ minLength: 1, maxLength: 20 }),
        ({ todos, id }, newText) => {
          const result = editTodoPure(todos, id, newText);
          result.forEach((t) => {
            if (t.id === id) expect(t.text).toBe(newText);
            else expect(t.text).toBe(todos.find((o) => o.id === t.id)!.text);
          });
        },
      ),
      { numRuns: 100 },
    );
  });

  it("delete removes the target and keeps the rest in order", () => {
    fc.assert(
      fc.property(stateArb, ({ todos, id }) => {
        const result = deleteTodoPure(todos, id);
        expect(result.some((t) => t.id === id)).toBe(false);
        expect(result).toEqual(todos.filter((t) => t.id !== id));
      }),
      { numRuns: 100 },
    );
  });
});
