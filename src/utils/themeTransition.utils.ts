import { flushSync } from "react-dom";

const DURATION_MS = 500;

/** Transisi terakhir. Yang lama tidak boleh melepas penanda milik yang baru. */
let current: ReturnType<typeof document.startViewTransition> | undefined;

/** Tengah elemen yang baru dipilih, atau tengah layar jika elemennya tidak ada. */
const getOrigin = () => {
  const element = document.activeElement;
  const rect = element && element !== document.body ? element.getBoundingClientRect() : undefined;
  return rect
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
};

/**
 * Jalankan `apply`, dengan tampilan baru yang menyebar melingkar dari elemen yang dipilih:
 *
 *   runThemeTransition(() => setTheme("dark"));
 *
 * Tampilan langsung berganti jika browser belum mendukung View Transitions atau user mengurangi gerakan.
 */
export const runThemeTransition = (apply: () => void) => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("startViewTransition" in document) || prefersReducedMotion) {
    apply();
    return;
  }

  const root = document.documentElement;
  const { x, y } = getOrigin();
  // Jarak ke sudut terjauh, supaya lingkarannya menutup seluruh layar
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  // Mematikan transisi warna CSS (styles/index.css), supaya tampilan baru langsung utuh di dalam lingkaran
  root.setAttribute("data-theme-transition", "");
  const transition = document.startViewTransition(() => flushSync(apply));

  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: DURATION_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
      )
    )
    // Dilewati browser, mis. saat pilihan lain diklik sebelum selesai. Tampilannya tetap berganti.
    .catch(() => undefined);

  current = transition;
  void transition.finished.finally(() => {
    if (current === transition) root.removeAttribute("data-theme-transition");
  });
};
