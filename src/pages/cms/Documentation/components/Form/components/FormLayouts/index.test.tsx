import type { ComponentType } from "react";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import DocHorizontalForm from "./components/HorizontalForm";
import DocStickyForm from "./components/StickyForm";
import DocVerticalForm from "./components/VerticalForm";

/** Form demo pertama di halaman. */
const openFirstForm = (Page: ComponentType) => {
  const { container } = renderWithProviders(
    <MemoryRouter>
      <Page />
    </MemoryRouter>
  );
  return within(container.querySelector("form")!);
};

describe.each([
  ["vertical", DocVerticalForm],
  ["horizontal", DocHorizontalForm],
  ["sticky", DocStickyForm],
])("%s form page", (_, Page) => {
  it("validates, saves, and resets", async () => {
    const user = userEvent.setup();
    const form = openFirstForm(Page);

    await user.click(form.getByRole("button", { name: "Simpan" }));
    expect(await form.findByText("Nama minimal 3 karakter")).toBeInTheDocument();
    expect(form.getByText("Email tidak valid")).toBeInTheDocument();
    expect(form.getByLabelText(/^Nama/)).toHaveFocus();

    await user.type(form.getByLabelText(/^Nama/), "Budi");
    await user.type(form.getByLabelText(/^Email/), "budi@example.com");
    await user.click(form.getByRole("button", { name: "Simpan" }));
    expect(await screen.findByText("Data Budi tersimpan (simulasi).")).toBeInTheDocument();

    await user.click(form.getByRole("button", { name: "Reset" }));
    expect(form.getByLabelText(/^Nama/)).toHaveValue("");
    expect(screen.queryByText("Data Budi tersimpan (simulasi).")).not.toBeInTheDocument();
  });
});
