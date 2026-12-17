import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { renderWithProviders } from "@/test/test-utils";
import { BasePasswordStrengthInput } from ".";
import { createPasswordRules } from "./utils";

const getMeter = () => screen.getByRole("meter", { name: "Kekuatan password" });
const getRule = (label: string) =>
  within(screen.getByRole("list")).getByText(label, { exact: false }).closest("li");

describe("BasePasswordStrengthInput", () => {
  it("starts with an empty meter and every rule unmet", () => {
    renderWithProviders(<BasePasswordStrengthInput name="password" />);

    expect(getMeter()).toHaveAttribute("aria-valuenow", "0");
    expect(getMeter()).toHaveAttribute("aria-valuemax", "4");
    expect(screen.getAllByText("(belum terpenuhi)")).toHaveLength(5);
  });

  it("updates the meter and the checklist while typing", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <UIFormField label="Password">
        <BasePasswordStrengthInput name="password" />
      </UIFormField>
    );

    await user.type(screen.getByLabelText("Password"), "Abcdefg1");

    expect(getMeter()).toHaveAttribute("aria-valuenow", "3");
    expect(getMeter()).toHaveAttribute("aria-valuetext", "Kuat");
    expect(getRule("Minimal 8 karakter")).toHaveTextContent("(terpenuhi)");
    expect(getRule("Mengandung simbol")).toHaveTextContent("(belum terpenuhi)");
  });

  it("passes the value and its strength to onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<BasePasswordStrengthInput name="password" placeholder="Password" onChange={onChange} />);

    await user.type(screen.getByPlaceholderText("Password"), "a");

    expect(onChange).toHaveBeenCalledWith("a", expect.objectContaining({ level: 1, isValid: false }));
  });

  it("keeps showing the controlled value", async () => {
    const user = userEvent.setup();
    renderWithProviders(<BasePasswordStrengthInput name="password" placeholder="Password" value="Abcdefg1!" />);

    await user.type(screen.getByPlaceholderText("Password"), "x");

    expect(screen.getByPlaceholderText("Password")).toHaveValue("Abcdefg1!");
    expect(getMeter()).toHaveAttribute("aria-valuetext", "Sangat kuat");
  });

  it("stores the value in React Hook Form and follows reset", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    const Form = () => {
      const { control, handleSubmit, reset } = useForm({ defaultValues: { password: "" } });
      return (
        <form onSubmit={handleSubmit((data) => onSubmit(data))}>
          <BasePasswordStrengthInput name="password" control={control} placeholder="Password" />
          <button type="submit">Simpan</button>
          <button type="button" onClick={() => reset()}>
            Reset
          </button>
        </form>
      );
    };
    renderWithProviders(<Form />);

    await user.type(screen.getByPlaceholderText("Password"), "Abcdefg1!");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSubmit).toHaveBeenCalledWith({ password: "Abcdefg1!" });

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByPlaceholderText("Password")).toHaveValue("");
    expect(getMeter()).toHaveAttribute("aria-valuenow", "0");
  });

  it("uses custom rules, levels, and labels", () => {
    renderWithProviders(
      <BasePasswordStrengthInput
        name="password"
        defaultValue="Abcdefg1"
        rules={createPasswordRules({ symbol: false })}
        levels={[
          { label: "Weak", colorPalette: "red" },
          { label: "Strong", colorPalette: "green" },
        ]}
        labels={{ meter: "Password strength", passed: "met", failed: "not met" }}
      />
    );

    const meter = screen.getByRole("meter", { name: "Password strength" });
    expect(meter).toHaveAttribute("aria-valuemax", "2");
    expect(meter).toHaveAttribute("aria-valuetext", "Strong");
    expect(screen.getAllByText("(met)")).toHaveLength(4);
  });

  it("can hide the meter and the checklist", () => {
    renderWithProviders(<BasePasswordStrengthInput name="password" showMeter={false} showRules={false} />);

    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("describes the input with the helper text and the checklist", () => {
    renderWithProviders(
      <UIFormField label="Password" helperText="Jangan pakai password lama">
        <BasePasswordStrengthInput name="password" />
      </UIFormField>
    );

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAccessibleDescription(/Jangan pakai password lama/);
    expect(input).toHaveAccessibleDescription(/Minimal 8 karakter/);
  });
});
