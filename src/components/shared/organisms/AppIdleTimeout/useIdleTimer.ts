import { useCallback, useEffect, useRef, useState } from "react";

export type IdleState = "active" | "prompted" | "idle";

export interface UseIdleTimerOptions {
  /** Lama tidak aktif sampai dianggap idle, dalam detik. */
  timeout: number;
  /** Peringatan muncul sekian detik sebelum idle. `0` = tanpa peringatan. Default: `0`. */
  promptBefore?: number;
  /** Dipanggil saat peringatan muncul. */
  onPrompt?: () => void;
  /** Dipanggil sekali saat waktu habis. */
  onIdle?: () => void;
  /** Dipanggil saat kembali aktif setelah peringatan, mis. karena `reset()` atau aktivitas di tab lain. */
  onActive?: () => void;
  /** Event yang dihitung sebagai aktivitas. Default: gerak mouse, klik, ketik, scroll, dan sentuh. */
  events?: readonly string[];
  /** Jeda minimal antar pencatatan aktivitas, dalam milidetik. Default: `1000`. */
  throttle?: number;
  /** Bagikan aktivitas ke tab lain lewat localStorage, supaya aktif di satu tab menjaga semua tab. Default: `true`. */
  crossTab?: boolean;
  /** Kunci localStorage untuk `crossTab`. Default: `"idle-timer:last-activity"`. */
  storageKey?: string;
  /** Aktivitas menutup peringatan dengan sendirinya. Default: `false`, pengguna harus memilih di dialog. */
  dismissPromptOnActivity?: boolean;
  /** Matikan pemantauan. */
  disabled?: boolean;
}

export interface IdleTimer {
  state: IdleState;
  isPrompted: boolean;
  isIdle: boolean;
  /** Waktu (epoch ms) sesi akan idle. Terisi saat peringatan tampil, untuk hitung mundur. */
  idleAt: number | null;
  /** Catat aktivitas sekarang dan kembali aktif, mis. tombol "Tetap masuk". */
  reset: () => void;
  /** Anggap idle sekarang juga, mis. tombol "Keluar sekarang". */
  idleNow: () => void;
  /** Waktu (epoch ms) aktivitas terakhir di tab mana pun. */
  getLastActiveAt: () => number;
}

export const DEFAULT_IDLE_EVENTS = ["mousemove", "mousedown", "keydown", "wheel", "touchstart", "scroll"] as const;
const DEFAULT_STORAGE_KEY = "idle-timer:last-activity";

const readStorage = (key: string) => {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
};

const writeStorage = (key: string, value: number) => {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Mode privat atau kuota penuh: tetap jalan, hanya tanpa sinkron antar tab.
  }
};

/**
 * Deteksi pengguna yang tidak aktif: memberi peringatan `promptBefore` detik sebelum `timeout`, lalu idle.
 * Waktu dihitung dari jam sebenarnya, jadi tetap tepat setelah laptop tidur atau tab di latar belakang.
 */
export function useIdleTimer({
  timeout,
  promptBefore = 0,
  onPrompt,
  onIdle,
  onActive,
  events = DEFAULT_IDLE_EVENTS,
  throttle = 1000,
  crossTab = true,
  storageKey = DEFAULT_STORAGE_KEY,
  dismissPromptOnActivity = false,
  disabled = false,
}: UseIdleTimerOptions): IdleTimer {
  const [state, setState] = useState<IdleState>("active");
  const [idleAt, setIdleAt] = useState<number | null>(null);

  const stateRef = useRef<IdleState>("active");
  const lastActiveRef = useRef(Date.now());
  const lastRecordedRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const callbacksRef = useRef({ onPrompt, onIdle, onActive });
  useEffect(() => {
    callbacksRef.current = { onPrompt, onIdle, onActive };
  });

  const timeoutMs = Math.max(0, timeout) * 1000;
  const promptMs = Math.min(Math.max(0, promptBefore) * 1000, timeoutMs);

  const getLastActiveAt = useCallback(
    () => (crossTab ? Math.max(lastActiveRef.current, readStorage(storageKey)) : lastActiveRef.current),
    [crossTab, storageKey],
  );

  const changeState = useCallback((next: IdleState, nextIdleAt: number | null) => {
    const previous = stateRef.current;
    stateRef.current = next;
    setState(next);
    setIdleAt(nextIdleAt);
    if (previous === next) return;
    if (next === "prompted") callbacksRef.current.onPrompt?.();
    if (next === "idle") callbacksRef.current.onIdle?.();
    if (next === "active") callbacksRef.current.onActive?.();
  }, []);

  /** Hitung ulang dari aktivitas terakhir, ubah state jika perlu, dan jadwalkan pemeriksaan berikutnya. */
  const evaluate = useCallback(() => {
    clearTimeout(timerRef.current);
    if (disabled || stateRef.current === "idle") return;

    const now = Date.now();
    const last = getLastActiveAt();
    const deadline = last + timeoutMs;
    const promptAt = deadline - promptMs;

    if (now >= deadline) {
      changeState("idle", deadline);
      return;
    }
    if (promptMs > 0 && now >= promptAt) {
      changeState("prompted", deadline);
      timerRef.current = setTimeout(evaluate, deadline - now);
      return;
    }
    if (stateRef.current !== "active") changeState("active", null);
    timerRef.current = setTimeout(evaluate, (promptMs > 0 ? promptAt : deadline) - now);
  }, [changeState, disabled, getLastActiveAt, promptMs, timeoutMs]);

  const recordActivity = useCallback(
    (at: number) => {
      lastActiveRef.current = at;
      lastRecordedRef.current = at;
      if (crossTab) writeStorage(storageKey, at);
    },
    [crossTab, storageKey],
  );

  const reset = useCallback(() => {
    recordActivity(Date.now());
    if (stateRef.current !== "active") changeState("active", null);
    evaluate();
  }, [changeState, evaluate, recordActivity]);

  const idleNow = useCallback(() => {
    clearTimeout(timerRef.current);
    if (stateRef.current !== "idle") changeState("idle", Date.now());
  }, [changeState]);

  // Mulai: muat halaman dihitung sebagai aktivitas, supaya catatan lama di localStorage tidak langsung membuat idle.
  // Berjalan ulang hanya saat dinyalakan atau aturan waktunya berubah, karena `evaluate` dan `recordActivity` stabil.
  useEffect(() => {
    if (disabled) {
      clearTimeout(timerRef.current);
      // Dimatikan saat peringatan tampil: tutup tanpa memanggil callback.
      stateRef.current = "active";
      setState("active");
      setIdleAt(null);
      return undefined;
    }
    if (stateRef.current !== "idle") {
      recordActivity(Date.now());
      evaluate();
    }
    return () => clearTimeout(timerRef.current);
  }, [disabled, evaluate, recordActivity]);

  // Aktivitas pengguna.
  useEffect(() => {
    if (disabled) return undefined;
    const onActivity = () => {
      const current = stateRef.current;
      if (current === "idle" || (current === "prompted" && !dismissPromptOnActivity)) return;
      const now = Date.now();
      if (now - lastRecordedRef.current < throttle) return;
      recordActivity(now);
      if (current === "prompted") evaluate();
    };
    events.forEach((name) => window.addEventListener(name, onActivity, { passive: true, capture: true }));
    return () => events.forEach((name) => window.removeEventListener(name, onActivity, { capture: true }));
  }, [disabled, dismissPromptOnActivity, evaluate, events, recordActivity, throttle]);

  // Aktivitas di tab lain, dan kembali dari tab latar belakang atau laptop tidur.
  useEffect(() => {
    if (disabled) return undefined;
    const onStorage = (event: StorageEvent) => {
      if (crossTab && event.key === storageKey) evaluate();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") evaluate();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [crossTab, disabled, evaluate, storageKey]);

  return {
    state,
    isPrompted: state === "prompted",
    isIdle: state === "idle",
    idleAt,
    reset,
    idleNow,
    getLastActiveAt,
  };
}
