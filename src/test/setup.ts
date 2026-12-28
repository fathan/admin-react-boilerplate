import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

// `findBy` dan `waitFor` bawaannya menyerah setelah 1 detik, terlalu singkat saat mesin sedang penuh.
configure({ asyncUtilTimeout: 5_000 });

// jsdom tidak punya ResizeObserver; dibutuhkan oleh positioning (floating-ui)
// milik Chakra Tooltip/Popover/Menu.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Idem untuk IntersectionObserver; dibutuhkan UICarousel.
globalThis.IntersectionObserver ??= class IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "";
  readonly scrollMargin = "";
  readonly thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
};

// jsdom tidak punya Element.scrollTo; dibutuhkan Chakra Select saat dibuka.
Element.prototype.scrollTo ??= () => undefined;

// Idem, untuk pilihan aktif di AppCommandPalette.
Element.prototype.scrollIntoView ??= () => undefined;

// Leaflet memeriksa ini untuk memastikan browser mendukung SVG. Dibutuhkan bentuk di AppLeafletMap.
Object.assign(SVGElement.prototype, { createSVGRect: () => undefined });

// Versi jsdom hanya mencetak error "not implemented"; dipanggil oleh ScrollRestoration.
window.scrollTo = () => undefined;

// jsdom tidak punya matchMedia. Dianggap layar kecil: semua media query tidak cocok.
window.matchMedia ??= (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }) as unknown as MediaQueryList;
