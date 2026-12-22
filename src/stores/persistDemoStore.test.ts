import { describe, it, expect, beforeEach } from "vitest";

import { PERSIST_DEMO_KEY, usePersistDemoStore } from "./persistDemoStore";

const readStorage = () => {
  const raw = localStorage.getItem(PERSIST_DEMO_KEY);
  return raw ? JSON.parse(raw) : null;
};

describe("usePersistDemoStore", () => {
  beforeEach(() => {
    localStorage.clear();
    usePersistDemoStore.getState().resetData();
    usePersistDemoStore.getState().setDraftTitle("");
  });

  it("writes persisted fields to localStorage", () => {
    usePersistDemoStore.getState().addCar("Ferrari", "Merah");

    const stored = readStorage();
    expect(stored.state.cars).toHaveLength(1);
    expect(stored.state.cars[0]).toMatchObject({ name: "Ferrari", color: "Merah" });
    expect(stored.version).toBe(2);
  });

  it("does not persist fields excluded by partialize", () => {
    usePersistDemoStore.getState().setDraftTitle("Rahasia sementara");

    const stored = readStorage();
    expect(stored.state.draftTitle).toBeUndefined();
    expect(stored.state.hasHydrated).toBeUndefined();
  });

  it("removeCar updates the stored list", () => {
    usePersistDemoStore.getState().addCar("Jazz", "Biru");
    const id = usePersistDemoStore.getState().cars[0]!.id;

    usePersistDemoStore.getState().removeCar(id);

    expect(readStorage().state.cars).toEqual([]);
  });

  it("clearStorage removes the key from localStorage", () => {
    usePersistDemoStore.getState().setNotes("catatan");
    expect(localStorage.getItem(PERSIST_DEMO_KEY)).not.toBeNull();

    usePersistDemoStore.persist.clearStorage();

    expect(localStorage.getItem(PERSIST_DEMO_KEY)).toBeNull();
  });
});
