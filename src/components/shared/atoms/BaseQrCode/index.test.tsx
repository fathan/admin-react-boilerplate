import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import BaseQrCode from ".";

const getPattern = () => screen.getByRole("img").querySelector("path")?.getAttribute("d");

describe("BaseQrCode", () => {
  it("draws a different pattern for a different value", () => {
    const { unmount } = renderWithProviders(<BaseQrCode value="https://a.example" />);
    const first = getPattern();
    unmount();

    renderWithProviders(<BaseQrCode value="https://b.example" />);
    expect(first).toBeTruthy();
    expect(getPattern()).not.toBe(first);
  });

  it("is named by ariaLabel", () => {
    renderWithProviders(<BaseQrCode value="x" ariaLabel="QR tiket masuk" />);

    expect(screen.getByRole("img", { name: "QR tiket masuk" })).toBeInTheDocument();
  });

  it("shows the logo on top of the pattern", () => {
    renderWithProviders(<BaseQrCode value="x" logo={<span>LOGO</span>} />);

    expect(screen.getByText("LOGO")).toBeInTheDocument();
  });

  it("has a download button only when a file name is given", () => {
    const { unmount } = renderWithProviders(<BaseQrCode value="x" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<BaseQrCode value="x" downloadFileName="tiket.png" />);
    expect(screen.getByRole("button", { name: "Unduh QR" })).toBeInTheDocument();
  });

  it("shows a message instead of crashing when the value does not fit", () => {
    renderWithProviders(<BaseQrCode value={"a".repeat(3000)} />);

    expect(screen.getByText("Data terlalu panjang untuk QR code")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("counts bytes, not characters, against the limit", () => {
    // 700 karakter tiga byte = 2100 byte: muat di level M (2331), tidak di Q (1663)
    const value = "あ".repeat(700);
    const { unmount } = renderWithProviders(<BaseQrCode value={value} errorCorrection="M" />);
    expect(screen.getByRole("img")).toBeInTheDocument();
    unmount();

    renderWithProviders(<BaseQrCode value={value} errorCorrection="Q" />);
    expect(screen.getByText("Data terlalu panjang untuk QR code")).toBeInTheDocument();
  });
});
