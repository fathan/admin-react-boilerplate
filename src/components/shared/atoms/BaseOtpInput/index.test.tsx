import { zodResolver } from "@hookform/resolvers/zod";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { renderWithProviders } from "@/test/test-utils";
import { BaseOtpInput } from ".";

const getCells = () => screen.getAllByRole<HTMLInputElement>("textbox", { name: /^Karakter \d dari/ });
const getCode = () => getCells().map((cell) => cell.value).join("");
const getFirstCell = () => getCells()[0]!;

describe("BaseOtpInput", () => {
  it("renders six cells by default and follows length", () => {
    const { unmount } = renderWithProviders(<BaseOtpInput name="otp" />);
    expect(getCells()).toHaveLength(6);
    unmount();

    renderWithProviders(<BaseOtpInput name="otp" length={4} />);
    expect(getCells()).toHaveLength(4);
  });

  it("sends the code as one string and reports when it is complete", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    renderWithProviders(<BaseOtpInput name="otp" length={4} onChange={onChange} onComplete={onComplete} />);

    await user.click(getFirstCell());
    await user.keyboard("123");
    expect(onChange).toHaveBeenLastCalledWith("123");
    expect(onComplete).not.toHaveBeenCalled();

    await user.keyboard("4");
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("opens the number keyboard only for numeric codes", () => {
    const { unmount } = renderWithProviders(<BaseOtpInput name="otp" />);
    expect(getFirstCell()).toHaveAttribute("inputmode", "numeric");
    unmount();

    renderWithProviders(<BaseOtpInput name="otp" type="alphanumeric" />);
    expect(getFirstCell()).toHaveAttribute("inputmode", "text");
    expect(getFirstCell()).toHaveAttribute("autocomplete", "one-time-code");
  });

  it("shows the controlled value", () => {
    renderWithProviders(<BaseOtpInput name="otp" length={4} value="98" />);

    expect(getCode()).toBe("98");
  });

  it("splits the cells into groups with a separator", () => {
    renderWithProviders(<BaseOtpInput name="otp" groupSize={3} separator="-" />);

    expect(getCells()).toHaveLength(6);
    expect(screen.getAllByText("-")).toHaveLength(1);
  });

  it("is named by the label of UIFormField", () => {
    renderWithProviders(
      <UIFormField label="Kode OTP">
        <BaseOtpInput name="otp" />
      </UIFormField>
    );

    expect(screen.getByRole("group", { name: "Kode OTP" })).toContainElement(getFirstCell());
  });

  it("stores the value in React Hook Form, focuses on error, and follows reset", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    const Form = () => {
      const { control, handleSubmit, reset } = useForm({
        resolver: zodResolver(z.object({ otp: z.string().length(4) })),
        defaultValues: { otp: "" },
      });
      return (
        <form onSubmit={handleSubmit((data) => onSubmit(data))}>
          <BaseOtpInput name="otp" length={4} control={control} />
          <button type="submit">Verifikasi</button>
          <button type="button" onClick={() => reset()}>
            Reset
          </button>
        </form>
      );
    };
    renderWithProviders(<Form />);

    await user.click(screen.getByRole("button", { name: "Verifikasi" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(getFirstCell()).toHaveFocus();

    await user.keyboard("1234");
    await user.click(screen.getByRole("button", { name: "Verifikasi" }));
    expect(onSubmit).toHaveBeenCalledWith({ otp: "1234" });

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(getCode()).toBe("");
  });
});
