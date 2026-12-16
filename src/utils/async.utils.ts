interface RunForEachOptions {
  /** Jumlah yang berjalan bersamaan. Default: 5, supaya server tidak kewalahan. */
  concurrency?: number;
  onProgress?: (doneCount: number) => void;
}

/**
 * Jalankan `action` untuk setiap item. Kegagalan satu item tidak menghentikan yang lain;
 * semua yang gagal dikembalikan beserta error-nya.
 */
export const runForEach = async <T>(
  items: T[],
  action: (item: T) => Promise<unknown>,
  { concurrency = 5, onProgress }: RunForEachOptions = {}
) => {
  const failures: { item: T; error: unknown }[] = [];
  let nextIndex = 0;
  let doneCount = 0;

  const work = async () => {
    while (nextIndex < items.length) {
      const item = items[nextIndex++]!;

      try {
        await action(item);
      } catch (error) {
        failures.push({ item, error });
      }
      onProgress?.(++doneCount);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, work));
  return failures;
};
