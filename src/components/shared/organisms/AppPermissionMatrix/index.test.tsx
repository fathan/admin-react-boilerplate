import { useState } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import AppPermissionMatrix, { type AppPermissionMatrixProps } from ".";
import { setPermissions } from "./utils";

const MODULES = [
  { key: "tags", label: "Tag", actions: ["view", "create", "delete"] },
  { key: "orders", label: "Order", actions: ["view", "approve"] },
];

const onChange = vi.fn();
const Example = ({ value: initial = [], ...props }: Partial<AppPermissionMatrixProps>) => {
  const [value, setValue] = useState<readonly string[]>(initial);
  return (
    <AppPermissionMatrix
      modules={MODULES}
      value={value}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
      {...props}
    />
  );
};
const box = (name: string) => screen.getByRole<HTMLInputElement>("checkbox", { name });
const click = (name: string) => userEvent.click(box(name));

describe("setPermissions", () => {
  it("keeps a fixed order, and permissions it does not know", () => {
    expect(setPermissions(["lain.x", "orders.view"], MODULES, ["tags.view"], true)).toEqual(["tags.view", "orders.view", "lain.x"]);
  });
});

describe("AppPermissionMatrix", () => {
  it("adds viewing to every other action, and takes them away together", async () => {
    renderWithProviders(<Example />);
    await click("Tag: delete");
    expect(onChange).toHaveBeenLastCalledWith(["tags.view", "tags.delete"]);
    await click("Tag: view");
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("selects a row, a column, or everything", async () => {
    renderWithProviders(<Example />);
    await click("Tag: Semua");
    expect(box("Tag: create")).toBeChecked();
    expect(box("Semua").indeterminate).toBe(true);

    await click("Semua: view");
    expect(box("Order: view")).toBeChecked();
    await click("Semua");
    expect(onChange).toHaveBeenLastCalledWith(["tags.view", "tags.create", "tags.delete", "orders.view", "orders.approve"]);
    await click("Semua");
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("only offers actions the module has", () => {
    renderWithProviders(<Example />);
    expect(screen.queryByRole("checkbox", { name: "Order: create" })).not.toBeInTheDocument();
    expect(box("Order: approve")).toBeInTheDocument();
  });

  it("never changes permissions the user may not grant", async () => {
    renderWithProviders(<Example value={["tags.view", "tags.delete"]} canGrant={(permission) => permission !== "tags.delete"} />);
    expect(box("Tag: delete")).toBeDisabled();
    expect(box("Tag: delete")).toBeChecked();

    await click("Tag: view");
    expect(onChange).toHaveBeenLastCalledWith(["tags.delete"]);
    await click("Semua");
    expect(box("Tag: delete")).toBeChecked();
  });

  it("can be read only", () => {
    renderWithProviders(<Example isReadOnly value={["tags.view"]} />);
    screen.getAllByRole("checkbox").forEach((checkbox) => expect(checkbox).toBeDisabled());
  });
});
