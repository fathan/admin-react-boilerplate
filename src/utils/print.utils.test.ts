import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPageCss, getPaperDimensions, printElement } from "./print.utils";

describe("page size", () => {
  it("swaps the sides for landscape, but not for receipts", () => {
    expect(getPaperDimensions("A4", "landscape")).toEqual({ width: 297, height: 210 });
    expect(getPaperDimensions("receipt80", "landscape")).toEqual({ width: 80, height: null });
  });

  it("writes the page rule", () => {
    expect(getPageCss({ size: "A5", margin: 10 })).toBe("@page { size: 148mm 210mm; margin: 10mm; }");
    expect(getPageCss({ hasPageNumbers: true })).toContain("counter(page)");
  });

  it("makes a receipt as long as its content", () => {
    // 96 px = 25,4 mm, ditambah jarak tepi 3 mm di dua sisi dan 2 mm cadangan
    expect(getPageCss({ size: "receipt80" }, 96)).toContain("size: 80mm 34mm");
  });
});

describe("printElement", () => {
  let element: HTMLElement;
  const seen: { text?: string; title?: string; isDark?: boolean; page?: string; field?: string } = {};

  beforeEach(() => {
    document.title = "CMS";
    document.documentElement.className = "dark";
    element = document.createElement("div");
    element.innerHTML = '<p>Invoice</p><input value="lama">';
    document.body.append(element);
    element.querySelector("input")!.value = "baru";

    window.print = vi.fn(() => {
      const root = document.querySelector<HTMLElement>(".print-root")!;
      seen.text = root.textContent!;
      seen.field = root.querySelector("input")!.value;
      seen.title = document.title;
      seen.isDark = document.documentElement.classList.contains("dark");
      seen.page = document.head.lastElementChild!.textContent!;
      window.dispatchEvent(new Event("afterprint"));
    });
  });

  afterEach(() => {
    element.remove();
    document.documentElement.className = "";
  });

  it("prints a copy in light mode, with the title as the file name", async () => {
    await printElement(element, { title: "INV-001", size: "A5" });
    expect(seen).toMatchObject({ text: "Invoice", field: "baru", title: "INV-001", isDark: false });
    expect(seen.page).toContain("148mm 210mm");
  });

  it("puts everything back afterwards, also when printing fails", async () => {
    const check = () => {
      expect(document.querySelector(".print-root")).toBeNull();
      expect(document.title).toBe("CMS");
      expect(document.documentElement.className).toBe("dark");
    };
    await printElement(element, { title: "INV-001" });
    check();

    window.print = vi.fn(() => {
      throw new Error("Diblokir");
    });
    await expect(printElement(element)).rejects.toThrow("Diblokir");
    check();
  });

  it("ignores a second click while the dialog is open", async () => {
    await Promise.all([printElement(element), printElement(element)]);
    expect(window.print).toHaveBeenCalledTimes(1);
  });
});
