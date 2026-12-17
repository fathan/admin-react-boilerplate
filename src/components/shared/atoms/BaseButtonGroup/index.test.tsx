import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { renderWithProviders } from "@/test/test-utils";
import BaseButtonGroup from ".";

describe("BaseButtonGroup", () => {
  it("groups its buttons under one name", () => {
    renderWithProviders(
      <BaseButtonGroup ariaLabel="Aksi dokumen">
        <BaseButton>Simpan</BaseButton>
        <BaseButton>Batal</BaseButton>
      </BaseButtonGroup>
    );

    const group = screen.getByRole("group", { name: "Aksi dokumen" });
    expect(group).toContainElement(screen.getByRole("button", { name: "Simpan" }));
    expect(group).toContainElement(screen.getByRole("button", { name: "Batal" }));
  });

  it("passes variant and size down, and lets a button override them", () => {
    renderWithProviders(
      <>
        <BaseButtonGroup ariaLabel="Grup" variant="outline" size="xs">
          <BaseButton>Dari grup</BaseButton>
          <BaseButton variant="solid" size="md">
            Sendiri
          </BaseButton>
        </BaseButtonGroup>
        <BaseButton>Tanpa grup</BaseButton>
        <BaseButton variant="outline" size="xs">
          Outline kecil
        </BaseButton>
      </>
    );

    const classOf = (name: string) => screen.getByRole("button", { name }).className;
    expect(classOf("Dari grup")).toBe(classOf("Outline kecil"));
    expect(classOf("Sendiri")).toBe(classOf("Tanpa grup"));
    expect(classOf("Dari grup")).not.toBe(classOf("Tanpa grup"));
  });
});
