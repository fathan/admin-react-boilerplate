import { describe, expect, it, vi } from "vitest";

import { runForEach } from "./async.utils";

describe("runForEach", () => {
  it("keeps going after a failure and reports what failed", async () => {
    const onProgress = vi.fn();

    const failures = await runForEach(
      [1, 2, 3],
      async (item) => {
        if (item === 2) throw new Error("rusak");
      },
      { onProgress }
    );

    expect(failures).toEqual([{ item: 2, error: new Error("rusak") }]);
    expect(onProgress).toHaveBeenLastCalledWith(3);
  });

  it("limits how many run at the same time", async () => {
    let running = 0;
    let highest = 0;

    await runForEach(
      Array.from({ length: 12 }, (_, index) => index),
      async () => {
        highest = Math.max(highest, ++running);
        await Promise.resolve();
        running--;
      },
      { concurrency: 3 }
    );

    expect(highest).toBe(3);
  });
});
