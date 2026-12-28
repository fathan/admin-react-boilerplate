import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { renderWithProviders } from "@/test/test-utils";
import UIFormField from ".";

describe("UIFormField", () => {
  it.each([
    ["text", <BaseTextInput key="text" name="field" />],
    ["password", <BasePasswordInput key="password" name="field" />],
    ["textarea", <BaseTextArea key="textarea" name="field" />],
  ])("connects its label to the %s input", (_type, input) => {
    renderWithProviders(<UIFormField label="Alamat">{input}</UIFormField>);

    expect(screen.getByLabelText("Alamat")).toHaveAttribute("name", "field");
  });

  it("keeps the label and the error working when horizontal", () => {
    renderWithProviders(
      <UIFormField label="Alamat" orientation="horizontal" error="Alamat wajib diisi">
        <BaseTextInput name="field" />
      </UIFormField>
    );

    const input = screen.getByLabelText("Alamat");
    expect(input).toHaveAttribute("name", "field");
    expect(input).toBeInvalid();
    expect(screen.getByText("Alamat wajib diisi")).toBeInTheDocument();
  });
});
