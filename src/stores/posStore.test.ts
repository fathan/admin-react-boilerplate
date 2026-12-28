import { beforeEach, describe, expect, it } from "vitest";

import { EMPTY_DRAFT, usePosStore } from "./posStore";

const latte = { productId: 5, choiceIds: ["size-regular"], note: "", quantity: 1 };
const state = () => usePosStore.getState();

beforeEach(() => usePosStore.setState({ ...EMPTY_DRAFT, heldOrders: [] }));

describe("cart", () => {
  it("merges equal items and keeps different ones apart", () => {
    state().addItem(latte);
    state().addItem(latte);
    state().addItem({ ...latte, note: "tanpa es" });

    expect(state().items.map(({ quantity }) => quantity)).toEqual([2, 1]);
  });

  it("merges a line that becomes equal to another one after editing", () => {
    state().addItem(latte);
    state().addItem({ ...latte, note: "tanpa es", quantity: 2 });

    state().replaceItem(state().items[1]!.key, { ...latte, quantity: 2 });

    expect(state().items).toMatchObject([{ note: "", quantity: 3 }]);
  });

  it("removes a line when its quantity reaches zero", () => {
    state().addItem(latte);
    state().setQuantity(state().items[0]!.key, 0);
    expect(state().items).toEqual([]);
  });
});

describe("held orders", () => {
  it("holds the draft and starts a new one", () => {
    state().addItem(latte);
    state().updateDraft({ tableNumber: "7", customerId: 3 });
    state().holdDraft("");

    expect(state()).toMatchObject(EMPTY_DRAFT);
    expect(state().heldOrders).toMatchObject([{ label: "Meja 7", customerId: 3 }]);
  });

  it("holds the current draft when another order is resumed", () => {
    state().addItem(latte);
    state().holdDraft("Budi");
    state().addItem({ ...latte, productId: 9 });

    state().resumeOrder(state().heldOrders[0]!.id);

    expect(state().items).toMatchObject([{ productId: 5 }]);
    expect(state().heldOrders).toHaveLength(1);
    expect(state().heldOrders[0]!.items).toMatchObject([{ productId: 9 }]);
  });

  it("does not hold an empty cart, and survives a reload", () => {
    state().holdDraft("Kosong");
    expect(state().heldOrders).toEqual([]);

    state().addItem(latte);
    expect(JSON.parse(localStorage.getItem("pos-storage")!).state.items).toHaveLength(1);
  });
});
