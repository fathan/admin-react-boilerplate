import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import BaseTextTruncate from ".";

/** jsdom tidak menghitung layout, jadi ukuran teks ditentukan di sini. */
const mockTextHeight = ({ full, visible }: { full: number; visible: number }) => {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(full);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(visible);
};

describe("BaseTextTruncate", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("has no toggle when the text fits", () => {
    mockTextHeight({ full: 20, visible: 20 });
    renderWithProviders(<BaseTextTruncate isExpandable>Teks pendek</BaseTextTruncate>);

    expect(screen.getByText("Teks pendek")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("expands and collapses a text that does not fit", async () => {
    const user = userEvent.setup();
    mockTextHeight({ full: 100, visible: 40 });
    renderWithProviders(
      <BaseTextTruncate lines={2} isExpandable>
        Teks panjang
      </BaseTextTruncate>
    );

    const toggle = screen.getByRole("button", { name: "Selengkapnya" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Lebih sedikit" })).toHaveAttribute("aria-expanded", "true");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Selengkapnya" })).toBeInTheDocument();
  });

  it("shows the full text in a tooltip only when it is cut off", async () => {
    const user = userEvent.setup();
    mockTextHeight({ full: 100, visible: 20 });
    renderWithProviders(<BaseTextTruncate>Nama berkas yang sangat panjang</BaseTextTruncate>);

    await user.tab();

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Nama berkas yang sangat panjang");
  });

  it("cannot be focused when nothing is cut off", async () => {
    const user = userEvent.setup();
    mockTextHeight({ full: 20, visible: 20 });
    renderWithProviders(<BaseTextTruncate>Pendek</BaseTextTruncate>);

    await user.tab();

    expect(screen.getByText("Pendek")).not.toHaveFocus();
  });

  it("keeps measuring when the width changes after the text was cut off", () => {
    let resize = () => {};
    let observed: Element | undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe(element: Element) {
          observed = element;
        }
        unobserve() {}
        disconnect() {}
      }
    );
    mockTextHeight({ full: 100, visible: 20 });
    renderWithProviders(<BaseTextTruncate>Teks panjang</BaseTextTruncate>);
    expect(screen.getByText("Teks panjang")).toHaveAttribute("tabindex", "0");
    expect(observed).toBeInTheDocument();

    mockTextHeight({ full: 20, visible: 20 });
    act(() => resize());

    expect(screen.getByText("Teks panjang")).not.toHaveAttribute("tabindex");
  });
});
