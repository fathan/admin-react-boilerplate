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
});
