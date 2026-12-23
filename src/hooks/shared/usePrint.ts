import { useRef, useState, useSyncExternalStore } from "react";

import { printElement, printingStore, type PrintOptions } from "@/utils/print.utils";

/**
 * Cetak isi sebuah elemen:
 *
 *   const { ref, print, isPrinting } = usePrint<HTMLDivElement>({ title: "INV-001" });
 *
 *   <BaseButton onClick={print} isLoading={isPrinting}>Cetak</BaseButton>
 *   <div ref={ref}>...</div>
 */
export const usePrint = <T extends HTMLElement>(options: PrintOptions = {}) => {
  const ref = useRef<T>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const print = async () => {
    if (!ref.current) return;
    setIsPrinting(true);
    try {
      await printElement(ref.current, options);
    } finally {
      setIsPrinting(false);
    }
  };

  return { ref, print, isPrinting };
};

/**
 * `true` selama ada yang sedang dicetak. Dipakai komponen yang warnanya digambar lewat JavaScript, mis.
 * grafik, supaya beralih ke warna mode terang. Komponen yang memakai class `dark:` tidak membutuhkannya.
 */
export const useIsPrinting = () => useSyncExternalStore(printingStore.subscribe, printingStore.getSnapshot);
