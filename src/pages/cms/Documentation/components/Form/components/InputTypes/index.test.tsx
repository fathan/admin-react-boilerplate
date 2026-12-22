import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";
import { renderWithProviders } from "@/test/test-utils";
import { z } from "zod";
import { FieldDemo } from "./Shared/FieldDemo";

describe("FieldDemo", () => {
  it("shows the stored value and the validation error", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <FieldDemo name="qty" label="Jumlah" defaultValue={2} schema={z.number("Wajib angka").max(10, "Maksimal 10")}>
        {({ register }) => <BaseNumberInput name="qty" registration={register({ valueAsNumber: true })} />}
      </FieldDemo>,
    );
    const input = screen.getByLabelText("Jumlah");
    expect(screen.getByText("2")).toBeInTheDocument();

    await user.type(input, "5");
    expect(await screen.findByText("Maksimal 10")).toBeInTheDocument();
    expect(screen.getByText("25")).toBeInTheDocument();

    await user.clear(input);
    expect(await screen.findByText("Wajib angka")).toBeInTheDocument();
    expect(screen.getByText("NaN")).toBeInTheDocument();
  });
});
