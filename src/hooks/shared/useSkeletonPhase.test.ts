import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSkeletonPhase } from "./useSkeletonPhase";

const setup = (isLoading: boolean, options = {}) =>
  renderHook(({ loading }) => useSkeletonPhase(loading, options), { initialProps: { loading: isLoading } });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("useSkeletonPhase", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("switches at once by default", () => {
    const { result, rerender } = setup(true);
    expect(result.current).toBe("visible");
    rerender({ loading: false });
    expect(result.current).toBe("done");
  });

  it("never shows the skeleton when the data arrives within the delay", () => {
    const { result, rerender } = setup(true, { delay: 200, minDuration: 500 });
    expect(result.current).toBe("waiting");
    wait(150);
    rerender({ loading: false });
    expect(result.current).toBe("done");
    wait(1000);
    expect(result.current).toBe("done");
  });

  it("stays for the minimum time once shown", () => {
    const { result, rerender } = setup(true, { delay: 200, minDuration: 500 });
    wait(200);
    expect(result.current).toBe("visible");
    wait(100);
    rerender({ loading: false });
    expect(result.current).toBe("visible");
    wait(399);
    expect(result.current).toBe("visible");
    wait(1);
    expect(result.current).toBe("done");
  });

  it("does not hold the content back when it was already shown long enough", () => {
    const { result, rerender } = setup(true, { minDuration: 500 });
    wait(800);
    rerender({ loading: false });
    expect(result.current).toBe("done");
  });

  it("does not let the content through on the first render of a reload", () => {
    const seen: string[] = [];
    const { rerender } = renderHook(
      ({ loading }) => {
        const phase = useSkeletonPhase(loading, { delay: 100 });
        seen.push(phase);
      },
      { initialProps: { loading: false } }
    );
    seen.length = 0;
    rerender({ loading: true });
    expect(seen).not.toContain("done");
  });

  it("keeps showing when loading starts again before it left", () => {
    const { result, rerender } = setup(true, { delay: 200, minDuration: 500 });
    wait(250);
    rerender({ loading: false });
    rerender({ loading: true });
    expect(result.current).toBe("visible");
    wait(2000);
    expect(result.current).toBe("visible");
  });
});
