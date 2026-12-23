import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import AppIndonesiaMap, { type AppIndonesiaMapProps, type ProvinceDatum } from ".";

const DATA: ProvinceDatum[] = [
  { code: "31", value: 18450, details: [{ label: "Pertumbuhan", value: "+9,6%" }] },
  { code: "32", value: 21300 },
  { code: "51", value: 0, hoverColor: "#00ff00" },
];

const setup = (props: Partial<AppIndonesiaMapProps> = {}) =>
  renderWithProviders(<AppIndonesiaMap label="Pesanan" valueLabel="pesanan" data={DATA} {...props} />);

const region = (name: RegExp) => screen.getByLabelText(name);
const fillOf = (name: RegExp) => region(name).querySelector("path")?.getAttribute("fill");
const tooltip = () => document.querySelector<HTMLElement>("[data-map-tooltip]");

describe("AppIndonesiaMap", () => {
  it("draws all 38 provinces with their data in the name", () => {
    setup();
    expect(document.querySelectorAll("[data-province]")).toHaveLength(38);
    expect(region(/^DKI Jakarta/)).toHaveAccessibleName("DKI Jakarta, 18.450 pesanan, Pertumbuhan +9,6%");
    expect(region(/^Bali/)).toHaveAccessibleName("Bali, 0 pesanan");
    expect(region(/^Aceh/)).toHaveAccessibleName("Aceh, Tidak ada data");
  });

  it("shows the data and the hover color, then restores both", () => {
    setup({ hoverColor: "#ff0000" });
    const before = fillOf(/^DKI Jakarta/);
    fireEvent.pointerMove(region(/^DKI Jakarta/));
    expect(fillOf(/^DKI Jakarta/)).toBe("#ff0000");
    expect(tooltip()).toHaveTextContent("DKI Jakarta18.450pesananPertumbuhan+9,6%");

    fireEvent.pointerLeave(region(/^DKI Jakarta/));
    expect(fillOf(/^DKI Jakarta/)).toBe(before);
    expect(tooltip()).toBeNull();
  });

  it("accepts a hover color per province, from a function or from the data", () => {
    setup({ hoverColor: (_, datum) => (datum ? "#111111" : "#222222") });
    fireEvent.pointerMove(region(/^Jawa Barat/));
    expect(fillOf(/^Jawa Barat/)).toBe("#111111");
    fireEvent.pointerMove(region(/^Aceh/));
    expect(fillOf(/^Aceh/)).toBe("#222222");
    expect(tooltip()).toHaveTextContent("Tidak ada data");
    fireEvent.pointerMove(region(/^Bali/));
    expect(fillOf(/^Bali/)).toBe("#00ff00");
  });

  it("colors by value, with a fixed color taking priority", () => {
    setup({ colors: ["#aaa", "#bbb"], breaks: [20000], emptyColor: "#eee", data: [...DATA, { code: "11", value: 1, color: "#123456" }] });
    expect(fillOf(/^DKI Jakarta/)).toBe("#aaa");
    expect(fillOf(/^Jawa Barat/)).toBe("#bbb");
    expect(fillOf(/^Papua Selatan/)).toBe("#eee");
    expect(fillOf(/^Aceh/)).toBe("#123456");
    const legend = within(screen.getByRole("list", { name: "pesanan" }));
    expect(legend.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["< 20.000", "≥ 20.000", "Tidak ada data"]);
  });

  it("replaces the tooltip and hides the legend", () => {
    setup({ legend: false, renderTooltip: (province) => <b>Isi {province.name}</b> });
    fireEvent.pointerMove(region(/^Aceh/));
    expect(tooltip()).toHaveTextContent(/^Isi Aceh$/);
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("selects by click and keyboard only when onSelect is given", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = setup();
    expect(screen.queryByRole("button", { name: /^Bali,/ })).toBeNull();

    rerender(<AppIndonesiaMap label="Pesanan" data={DATA} onSelect={onSelect} selectedCode="51" />);
    const bali = screen.getByRole("button", { name: /^Bali,/ });
    expect(bali).toHaveAttribute("aria-pressed", "true");
    await user.click(bali);
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ code: "51" }), DATA[2]);
  });

  it("has one tab stop and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    setup();
    expect(document.querySelectorAll('[data-province][tabindex="0"]')).toHaveLength(1);
    region(/^Aceh/).focus();
    await user.keyboard("{ArrowRight}");
    expect(region(/^Sumatera Utara/)).toHaveFocus();
    await user.keyboard("{Home}{ArrowLeft}");
    expect(region(/^Papua Barat Daya/)).toHaveFocus();
    expect(document.querySelectorAll('[data-province][tabindex="0"]')).toHaveLength(1);
  });

  it("zooms to one island", async () => {
    const user = userEvent.setup();
    setup();
    const before = screen.getByRole("group", { name: "Pesanan" }).getAttribute("viewBox");
    await user.click(screen.getByRole("button", { name: "Jawa" }));
    expect(document.querySelectorAll("[data-province]")).toHaveLength(6);
    expect(screen.getByRole("group", { name: "Pesanan" }).getAttribute("viewBox")).not.toBe(before);
    expect(document.querySelectorAll('[data-province][tabindex="0"]')).toHaveLength(1);
  });

  it("shows the same data as a table, highest first", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Lihat tabel" }));
    const rows = within(screen.getByRole("table", { name: "Pesanan" })).getAllByRole("row");
    expect(rows).toHaveLength(39);
    expect(rows[1]).toHaveTextContent("Jawa Barat21.300-");
    expect(rows[2]).toHaveTextContent("DKI Jakarta18.450+9,6%");
    expect(rows[3]).toHaveTextContent("Bali0");
    await user.click(screen.getByRole("button", { name: "Lihat peta" }));
    expect(document.querySelectorAll("[data-province]")).toHaveLength(38);
  });

  describe("zoom and drag", () => {
    const map = () => screen.getByRole("group", { name: "Pesanan" });
    const getBox = () => map().getAttribute("viewBox")!.split(" ").map(Number) as [number, number, number, number];
    const drag = (element: Element, from: [number, number], to: [number, number]) => {
      const at = ([clientX, clientY]: [number, number]) => ({ clientX, clientY, pointerId: 1, isPrimary: true });
      fireEvent.pointerDown(element, { ...at(from), button: 0 });
      fireEvent.pointerMove(element, at(to));
      fireEvent.pointerUp(element, at(to));
    };

    it("zooms in and out with the buttons, and returns to the start", async () => {
      const user = userEvent.setup();
      setup();
      const start = getBox();
      const zoomIn = screen.getByRole("button", { name: "Perbesar peta" });
      const zoomOut = screen.getByRole("button", { name: "Perkecil peta" });
      const reset = screen.getByRole("button", { name: "Kembalikan posisi peta" });
      expect(zoomOut).toBeDisabled();
      expect(reset).toBeDisabled();

      await user.click(zoomIn);
      expect(getBox()[2]).toBeCloseTo(start[2] / 1.5);
      await user.click(zoomIn);
      await user.click(zoomOut);
      expect(getBox()[2]).toBeCloseTo(start[2] / 1.5);
      await user.click(reset);
      expect(getBox()).toEqual(start);
      expect(zoomOut).toBeDisabled();
    });

    it("moves the map by dragging, without selecting the province", () => {
      const onSelect = vi.fn();
      setup({ onSelect });
      const start = getBox();
      const province = region(/^Jawa Barat/);

      drag(province, [100, 100], [60, 90]);
      fireEvent.click(province);
      expect(getBox()[0]).toBeCloseTo(start[0] + 40);
      expect(getBox()[1]).toBeCloseTo(start[1] + 10);
      expect(tooltip()).toBeNull();
      expect(onSelect).not.toHaveBeenCalled();
    });

    it("still selects when the pointer barely moves", () => {
      const onSelect = vi.fn();
      setup({ onSelect });
      const start = getBox();

      drag(region(/^Jawa Barat/), [100, 100], [102, 101]);
      fireEvent.click(region(/^Jawa Barat/));
      expect(getBox()).toEqual(start);
      expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it("zooms by pinching with two fingers", () => {
      setup();
      const start = getBox();
      const finger = (pointerId: number, clientX: number) => ({
        pointerId, clientX, clientY: 100, pointerType: "touch", isPrimary: pointerId === 1,
      });

      fireEvent.pointerDown(map(), finger(1, 100));
      fireEvent.pointerDown(map(), finger(2, 200));
      fireEvent.pointerMove(map(), finger(2, 300));
      expect(getBox()[2]).toBeCloseTo(start[2] / 2);
    });

    it("zooms with Ctrl and the wheel, but leaves normal scrolling to the page", () => {
      setup();
      const start = getBox();

      expect(fireEvent.wheel(map(), { deltaY: -50 })).toBe(true);
      expect(getBox()).toEqual(start);
      expect(fireEvent.wheel(map(), { deltaY: -50, ctrlKey: true })).toBe(false);
      expect(getBox()[2]).toBeLessThan(start[2]);
    });

    it("zooms with the keyboard, and starts over on another island", async () => {
      const user = userEvent.setup();
      setup();
      const start = getBox();
      region(/^Aceh/).focus();
      await user.keyboard("+");
      expect(getBox()[2]).toBeLessThan(start[2]);
      await user.keyboard("0");
      expect(getBox()).toEqual(start);

      await user.keyboard("+");
      await user.click(screen.getByRole("button", { name: "Jawa" }));
      await user.click(screen.getByRole("button", { name: "Semua" }));
      expect(getBox()).toEqual(start);
    });

    it("can be turned off", () => {
      setup({ hasZoom: false });
      const start = getBox();
      drag(map(), [100, 100], [10, 10]);
      expect(getBox()).toEqual(start);
      expect(screen.queryByRole("button", { name: "Perbesar peta" })).toBeNull();
    });
  });

  describe("clickable legend", () => {
    const isDimmed = (name: RegExp) => region(name).querySelector("path")?.getAttribute("fill-opacity") !== "1";
    const COLORS = { colors: ["#aaa", "#bbb"], breaks: [20000], emptyColor: "#eee" };

    it("highlights the matching provinces, one or more at a time", async () => {
      const user = userEvent.setup();
      setup(COLORS);
      const high = screen.getByRole("button", { name: "≥ 20.000" });
      expect(isDimmed(/^DKI Jakarta/)).toBe(false);

      await user.click(high);
      expect(high).toHaveAttribute("aria-pressed", "true");
      expect([/^Jawa Barat/, /^DKI Jakarta/, /^Aceh/].map(isDimmed)).toEqual([false, true, true]);

      await user.click(screen.getByRole("button", { name: "Tidak ada data" }));
      expect([/^Jawa Barat/, /^DKI Jakarta/, /^Aceh/].map(isDimmed)).toEqual([false, true, false]);

      await user.click(high);
      await user.click(screen.getByRole("button", { name: "Tidak ada data" }));
      expect([/^Jawa Barat/, /^DKI Jakarta/, /^Aceh/].map(isDimmed)).toEqual([false, false, false]);
    });

    it("works with a custom legend, and forgets items that are gone", async () => {
      const user = userEvent.setup();
      const data = [{ code: "11", color: "#111111" }, { code: "31", color: "#222222" }];
      const { rerender } = setup({ data, legend: [{ label: "Aktif", color: "#111111" }] });
      await user.click(screen.getByRole("button", { name: "Aktif" }));
      expect([/^Aceh/, /^DKI Jakarta/].map(isDimmed)).toEqual([false, true]);

      rerender(<AppIndonesiaMap label="Pesanan" data={data} legend={[{ label: "Lain", color: "#222222" }]} />);
      expect(isDimmed(/^DKI Jakarta/)).toBe(false);
    });

    it("can be plain text", () => {
      setup({ ...COLORS, isLegendClickable: false });
      expect(screen.getByText("≥ 20.000")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "≥ 20.000" })).toBeNull();
    });
  });
});
