import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { renderWithProviders } from "@/test/test-utils";
import { BaseNumberInput } from ".";

describe("BaseNumberInput", () => {
  it("is labelled by its field", () => {
    renderWithProviders(
      <UIFormField label="Umur">
        <BaseNumberInput name="age" min={17} />
      </UIFormField>
    );
    const input = screen.getByLabelText("Umur");
    expect(input).toHaveAttribute("type", "number");
    expect(input).toHaveAttribute("min", "17");
  });

  it("falls back to the name as id outside a field", () => {
    renderWithProviders(<BaseNumberInput name="age" />);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("id", "age");
  });
});
