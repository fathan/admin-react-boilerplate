export const PAPER_SIZES = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 },
  F4: { width: 215, height: 330 },
  letter: { width: 216, height: 279 },
  /** Kertas struk. Tingginya mengikuti isi. */
  receipt80: { width: 80, height: null },
  receipt58: { width: 58, height: null },
} as const;

export type PaperSize = keyof typeof PAPER_SIZES;
export type PaperOrientation = "portrait" | "landscape";

export interface PrintOptions {
  /** Menjadi nama file saat disimpan sebagai PDF. Default: judul halaman. */
  title?: string;
  /** Default: `"A4"`. */
  size?: PaperSize;
  /** Tidak berlaku untuk kertas struk. Default: `"portrait"`. */
  orientation?: PaperOrientation;
  /** Jarak tepi dalam milimeter. Default: `14`, atau `3` untuk struk. */
  margin?: number;
  /** Nomor halaman di kanan bawah. Browser lama mengabaikannya. Default: `false`. */
  hasPageNumbers?: boolean;
}

export const isReceiptSize = (size: PaperSize) => PAPER_SIZES[size].height === null;
export const getDefaultMargin = (size: PaperSize) => (isReceiptSize(size) ? 3 : 14);

/** Ukuran kertas dalam milimeter, sudah memperhitungkan orientasinya. */
export const getPaperDimensions = (size: PaperSize, orientation: PaperOrientation = "portrait") => {
  const { width, height } = PAPER_SIZES[size];
  return orientation === "landscape" && height !== null ? { width: height, height: width } : { width, height };
};

const MM_PER_PX = 25.4 / 96;

export const getPageCss = (
  { size = "A4", orientation, margin = getDefaultMargin(size), hasPageNumbers = false }: PrintOptions,
  contentHeightPx = 0
) => {
  const { width, height } = getPaperDimensions(size, orientation);
  // Tinggi struk mengikuti isinya, supaya printer tidak mengeluarkan kertas kosong
  const pageHeight = height ?? Math.ceil(contentHeightPx * MM_PER_PX + margin * 2 + 2);
  const pageNumber = hasPageNumbers
    ? ` @bottom-right { content: counter(page) " / " counter(pages); font: 8pt sans-serif; color: #6b7280; }`
    : "";
  return `@page { size: ${width}mm ${pageHeight}mm; margin: ${margin}mm;${pageNumber} }`;
};

/** `cloneNode` tidak ikut menyalin gambar di dalam `<canvas>`, mis. grafik Chart.js. */
const replaceCanvases = (source: HTMLElement, clone: HTMLElement) => {
  const copies = clone.querySelectorAll("canvas");
  source.querySelectorAll("canvas").forEach((canvas, index) => {
    const image = document.createElement("img");
    image.src = canvas.toDataURL();
    image.style.width = "100%";
    copies[index]?.replaceWith(image);
  });
};

/** Nilai yang sedang diketik hanya ada di properti elemen, bukan di atribut yang ikut disalin. */
const copyFieldValues = (source: HTMLElement, clone: HTMLElement) => {
  const copies = clone.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
  source
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select")
    .forEach((field, index) => {
      const copy = copies[index];
      if (!copy) return;
      copy.value = field.value;
      if (field instanceof HTMLInputElement && copy instanceof HTMLInputElement) copy.checked = field.checked;
    });
};

const waitForImages = (root: HTMLElement) =>
  Promise.all(
    [...root.querySelectorAll("img")].map((image) => {
      image.loading = "eager";
      // Gambar yang gagal dimuat tidak boleh menahan pencetakan
      return image.decode?.().catch(() => undefined);
    })
  );

const PRINTING_CLASS = "is-printing";
let isPrinting = false;
const listeners = new Set<() => void>();

const setIsPrinting = (value: boolean) => {
  isPrinting = value;
  listeners.forEach((listener) => listener());
};

/** Untuk `useIsPrinting`. */
export const printingStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => isPrinting,
};

/** Beri waktu komponen yang memakai `useIsPrinting` untuk menggambar ulang. */
const waitForRedraw = () =>
  new Promise<void>((resolve) => {
    // `setTimeout` sebagai cadangan, karena frame berhenti saat tabnya di belakang
    const timer = setTimeout(resolve, 200);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        clearTimeout(timer);
        resolve();
      })
    );
  });

/**
 * Cetak satu elemen saja, tanpa sidebar dan bagian lain halaman. Dialog cetak browser juga menyediakan
 * "Simpan sebagai PDF". Selesai setelah dialognya ditutup.
 *
 * Atribut yang dikenali di dalam elemen: `data-print="hide"` tidak ikut dicetak, `"only"` hanya muncul di
 * kertas, `"keep"` tidak terpotong ke halaman berikutnya, dan `"new-page"` dimulai di halaman baru.
 */
export const printElement = async (element: HTMLElement, options: PrintOptions = {}): Promise<void> => {
  if (isPrinting) return;
  setIsPrinting(true);

  const root = document.createElement("div");
  const style = document.createElement("style");
  const html = document.documentElement;
  const originalTitle = document.title;
  const isDark = html.classList.contains("dark");

  try {
    await waitForRedraw();
    const clone = element.cloneNode(true) as HTMLElement;
    replaceCanvases(element, clone);
    copyFieldValues(element, clone);
    root.className = "print-root";
    root.append(clone);
    document.body.append(root);
    await Promise.all([waitForImages(root), document.fonts?.ready]);

    const { width } = getPaperDimensions(options.size ?? "A4", options.orientation);
    const margin = options.margin ?? getDefaultMargin(options.size ?? "A4");
    root.style.width = `${width - margin * 2}mm`;
    style.textContent = getPageCss(options, root.scrollHeight);
    document.head.append(style);

    if (options.title) document.title = options.title;
    // Kertas selalu putih, jadi dokumennya dicetak dengan warna mode terang
    html.classList.remove("dark");
    html.classList.add(PRINTING_CLASS);

    await new Promise<void>((resolve) => {
      window.addEventListener("afterprint", () => resolve(), { once: true });
      window.print();
    });
  } finally {
    root.remove();
    style.remove();
    html.classList.remove(PRINTING_CLASS);
    if (isDark) html.classList.add("dark");
    document.title = originalTitle;
    setIsPrinting(false);
  }
};
