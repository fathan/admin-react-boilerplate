import { describe, it, expect, beforeEach } from "vitest";

import { useStateDemoStore } from "./stateDemoStore";

describe("useStateDemoStore", () => {
  beforeEach(() => {
    useStateDemoStore.getState().reset();
  });

  it("increments and decrements the counter", () => {
    const { increment, decrement } = useStateDemoStore.getState();

    increment();
    increment();
    decrement();

    expect(useStateDemoStore.getState().count).toBe(1);
  });

  it("toggles the status flag", () => {
    useStateDemoStore.getState().toggleStatus();
    expect(useStateDemoStore.getState().status).toBe(true);
  });

  it("adds and removes items by id", () => {
    useStateDemoStore.getState().addItem("Budi");
    useStateDemoStore.getState().addItem("Ani");

    const [first, second] = useStateDemoStore.getState().items;
    expect(useStateDemoStore.getState().items).toHaveLength(2);

    useStateDemoStore.getState().removeItem(first!.id);

    const remaining = useStateDemoStore.getState().items;
    expect(remaining).toHaveLength(1);
    expect(remaining[0]!.id).toBe(second!.id);
  });

  it("reset restores the initial state", () => {
    const store = useStateDemoStore.getState();
    store.setCount(10);
    store.toggleStatus();
    store.addItem("Budi");

    store.reset();

    const state = useStateDemoStore.getState();
    expect(state.count).toBe(0);
    expect(state.status).toBe(false);
    expect(state.items).toEqual([]);
  });
});
