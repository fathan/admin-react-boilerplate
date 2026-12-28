import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import DocFontAwesomeIcons from "./components/FontAwesome";
import { ICONS as FONT_AWESOME } from "./components/FontAwesome/icons";
import { ICONS as LUCIDE } from "./components/Lucide/icons";
import { ICONS as PHOSPHOR } from "./components/Phosphor/icons";
import { ICONS as TABLER } from "./components/Tabler/icons";

afterEach(() => vi.restoreAllMocks());

describe("icon gallery", () => {
  it("finds icons with Indonesian words and copies the import", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    renderWithProviders(<DocFontAwesomeIcons />);

    await user.type(screen.getByRole("textbox", { name: "Cari ikon, mis. simpan" }), "simpan");
    const save = await screen.findByRole("button", { name: "FaFloppyDisk" });
    await vi.waitFor(() => expect(screen.queryByRole("button", { name: "FaHouse" })).not.toBeInTheDocument());
    await user.click(save);

    const code = 'import { FaFloppyDisk } from "react-icons/fa6";';
    expect(writeText).toHaveBeenCalledWith(code);
    expect(await screen.findByText(`Tersalin: ${code}`)).toBeInTheDocument();
  });

  it("says so when nothing matches or copying fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("ditolak"));
    renderWithProviders(<DocFontAwesomeIcons />);

    await user.click(screen.getByRole("button", { name: "FaHouse" }));
    expect(await screen.findByText(/Salin manual/)).toBeInTheDocument();

    await user.type(screen.getByRole("textbox", { name: "Cari ikon, mis. simpan" }), "zzz");
    expect(await screen.findByText("Ikon tidak ditemukan")).toBeInTheDocument();
  });

  it.each([
    ["Lucide", LUCIDE],
    ["Font Awesome", FONT_AWESOME],
    ["Phosphor", PHOSPHOR],
    ["Tabler", TABLER],
  ])("has working, unique icons for %s", (_, icons) => {
    expect(new Set(icons.map(({ name }) => name)).size).toBe(icons.length);
    expect(icons.every(({ Icon }) => Boolean(Icon))).toBe(true);
  });
});
