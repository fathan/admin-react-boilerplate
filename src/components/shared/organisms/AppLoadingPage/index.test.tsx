import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppLoadingPage from ".";

describe("AppLoadingPage", () => {
  afterEach(() => vi.useRealTimers());

  it("announces what is loading, without a progress bar by default", () => {
    renderWithProviders(<AppLoadingPage title="Menyiapkan dashboard" />);

    expect(screen.getByRole("status")).toHaveTextContent("Menyiapkan dashboard");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("keeps progress between 0 and 100", () => {
    const { rerender } = renderWithProviders(<AppLoadingPage progress={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<AppLoadingPage progress={-5} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("offers a retry only after the wait gets long", () => {
    vi.useFakeTimers();
    const onRetry = vi.fn();
    renderWithProviders(<AppLoadingPage slowAfter={3000} onRetry={onRetry} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
