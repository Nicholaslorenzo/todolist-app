import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { filterTodos } from "./filterTodos";
import type { Filter, Todo } from "../types";

const todoArb: fc.Arbitrary<Todo> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  text: fc.string({ minLength: 1, maxLength: 50 }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: 2_000_000_000_000 }),
});

const filtersArb = fc.constantFrom<Filter>("all", "active", "completed");

// Property 1: filter consistency
describe("filterTodos: property-based", () => {
  it("returns exactly the items matching the filter predicate", () => {
    fc.assert(
      fc.property(fc.array(todoArb, { maxLength: 50 }), filtersArb, (todos, f) => {
        const result = filterTodos(todos, f);
        const expected = todos.filter((t) =>
          f === "active" ? !t.completed : f === "completed" ? t.completed : true,
        );
        expect(result).toEqual(expected);
      }),
      { numRuns: 100 },
    );
  });

  it("is stable: same input gives same output", () => {
    fc.assert(
      fc.property(fc.array(todoArb, { maxLength: 30 }), filtersArb, (todos, f) => {
        expect(filterTodos(todos, f)).toEqual(filterTodos(todos, f));
      }),
      { numRuns: 100 },
    );
  });
});

describe("filterTodos: example-based", () => {
  const todos: Todo[] = [
    { id: "1", text: "a", completed: false, createdAt: 1 },
    { id: "2", text: "b", completed: true, createdAt: 2 },
  ];

  it('"all" returns everything', () => {
    expect(filterTodos(todos, "all")).toHaveLength(2);
  });

  it('"active" returns only not completed', () => {
    expect(filterTodos(todos, "active").map((t) => t.id)).toEqual(["1"]);
  });

  it('"completed" returns only completed', () => {
    expect(filterTodos(todos, "completed").map((t) => t.id)).toEqual(["2"]);
  });
});
