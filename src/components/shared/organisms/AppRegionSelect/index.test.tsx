import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppRegionSelect, { EMPTY_REGION, setRegionLevel, type RegionLoader, type RegionValue } from ".";

const jabar = { id: "32", name: "Jawa Barat" };
const bandung = { id: "3273", name: "Kota Bandung" };

const setup = (initial: RegionValue = EMPTY_REGION) => {
  const loadRegions = vi.fn<RegionLoader>((level) =>
    Promise.resolve(level === "province" ? [jabar, { id: "31", name: "DKI Jakarta" }] : [bandung])
  );
  const onChange = vi.fn();
  const Harness = () => {
    const [value, setValue] = useState(initial);
    return (
      <AppRegionSelect
        value={value}
        loadRegions={loadRegions}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    );
  };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  renderWithProviders(
    <QueryClientProvider client={client}>
      <Harness />
    </QueryClientProvider>
  );
  return { loadRegions, onChange };
};

const open = (name: string) => fireEvent.keyDown(screen.getByRole("combobox", { name }), { key: "ArrowDown" });

describe("setRegionLevel", () => {
  it("clears every level below the changed one", () => {
    const full: RegionValue = { province: jabar, regency: bandung, district: jabar, village: jabar };
    expect(setRegionLevel(full, "regency", jabar)).toEqual({
      province: jabar,
      regency: jabar,
      district: null,
      village: null,
    });
  });
});

describe("AppRegionSelect", () => {
  it("unlocks a level once its parent is chosen", async () => {
    const { loadRegions, onChange } = setup();
    expect(screen.getByLabelText("Kabupaten/Kota", { selector: "input" })).toBeDisabled();

    open("Provinsi");
    fireEvent.click(await screen.findByText("Jawa Barat"));
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_REGION, province: jabar });

    open("Kabupaten/Kota");
    fireEvent.click(await screen.findByText("Kota Bandung"));
    expect(loadRegions).toHaveBeenLastCalledWith("regency", "32");
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_REGION, province: jabar, regency: bandung });
  });

  it("clears the lower levels when the province changes", async () => {
    const { onChange } = setup({ ...EMPTY_REGION, province: jabar, regency: bandung });
    open("Provinsi");
    fireEvent.click(await screen.findByText("DKI Jakarta"));
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_REGION, province: { id: "31", name: "DKI Jakarta" } });
  });
});
