import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useAccentColor } from "./useAccentColor";

const root = document.documentElement;

describe("useAccentColor", () => {
  afterEach(() => {
    root.removeAttribute("style");
    root.removeAttribute("data-theme-color");
    root.classList.remove("dark");
  });

  it("follows the accent color and the dark mode", async () => {
    const { result } = renderHook(() => useAccentColor());
    expect(result.current).toBe("rgb(0, 102, 255)");

    act(() => {
      root.style.setProperty("--primary-500", "214 42 96");
      root.style.setProperty("--primary-400", "251 113 145");
      root.setAttribute("data-theme-color", "pink");
    });
    await waitFor(() => expect(result.current).toBe("rgb(214, 42, 96)"));

    act(() => root.classList.add("dark"));
    await waitFor(() => expect(result.current).toBe("rgb(251, 113, 145)"));
  });
});
