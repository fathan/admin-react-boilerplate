import { useCallback, useEffect, useReducer, useRef, useState } from "react";

import { parseDateInput, type RelativeTimeInput } from "@/components/shared/atoms/BaseRelativeTime/utils";

import { getCountdownParts, getNextTickDelay, type CountdownParts } from "./utils";

export type CountdownStatus = "idle" | "running" | "paused" | "completed";

export interface UseCountdownOptions {
  /** Waktu selesai: `Date`, string ISO, atau timestamp milidetik. Diutamakan dibanding `duration`. */
  target?: RelativeTimeInput | null;
  /** Lama hitung mundur dalam detik, dihitung sejak mulai. Dipakai jika `target` kosong. */
  duration?: number;
  /** Langsung berjalan saat dipasang atau saat `target`/`duration` berubah. Default: `true`. */
  autoStart?: boolean;
  /** Dipanggil sekali saat hitung mundur yang sedang berjalan mencapai nol. */
  onComplete?: () => void;
}

export interface CountdownState {
  /** Sisa waktu dalam milidetik. */
  remainingMs: number;
  /** Sisa waktu yang sudah dipecah menjadi hari, jam, menit, dan detik. */
  parts: CountdownParts;
  status: CountdownStatus;
  isRunning: boolean;
  isComplete: boolean;
  /** `false` jika `target` tidak valid dan `duration` kosong. */
  isValid: boolean;
  /** Mulai dari awal: durasi penuh, atau sampai `target`. Cocok untuk tombol "Kirim ulang". */
  start: () => void;
  pause: () => void;
  /** Lanjutkan setelah `pause`. Untuk `target`, sisa waktu kembali mengikuti jam sebenarnya. */
  resume: () => void;
  /** Kembali ke durasi penuh tanpa berjalan. */
  reset: () => void;
}

interface TimerState {
  status: CountdownStatus;
  /** Waktu selesai (epoch ms) saat berjalan. */
  endAt: number | null;
  /** Sisa waktu saat tidak berjalan. */
  frozenMs: number;
}

const COMPLETED: TimerState = { status: "completed", endAt: null, frozenMs: 0 };

/** `target` dalam epoch ms, `durationMs`, atau `null` jika tidak ada keduanya. */
const getSource = (target: UseCountdownOptions["target"], duration: number | undefined) => {
  const targetAt = parseDateInput(target)?.getTime() ?? null;
  const durationMs = duration !== undefined && Number.isFinite(duration) ? Math.max(0, duration) * 1000 : null;
  return { targetAt, durationMs };
};

const createState = (
  { targetAt, durationMs }: ReturnType<typeof getSource>,
  running: boolean,
): TimerState => {
  const now = Date.now();
  const endAt = targetAt ?? (durationMs === null ? null : now + durationMs);
  if (endAt === null || endAt <= now) return COMPLETED;
  return running ? { status: "running", endAt, frozenMs: 0 } : { status: "idle", endAt: null, frozenMs: endAt - now };
};

/**
 * Hitung mundur ke sebuah tanggal (`target`) atau selama sekian detik (`duration`), lengkap dengan kontrol.
 * Pembaruan dijadwalkan tepat saat angka detik berganti, dan disinkronkan ulang saat tab aktif kembali.
 */
export function useCountdown({ target, duration, autoStart = true, onComplete }: UseCountdownOptions): CountdownState {
  const source = getSource(target, duration);
  const { targetAt, durationMs } = source;
  const isValid = targetAt !== null || durationMs !== null;

  const [state, setState] = useState<TimerState>(() => createState(source, autoStart));
  const [tick, forceUpdate] = useReducer((count: number) => count + 1, 0);

  // Mulai ulang saat target atau durasi berubah (pola "menyesuaikan state saat props berubah" dari React).
  const sourceKey = `${targetAt}|${durationMs}`;
  const [prevSourceKey, setPrevSourceKey] = useState(sourceKey);
  if (sourceKey !== prevSourceKey) {
    setPrevSourceKey(sourceKey);
    setState(createState(source, autoStart));
  }

  const onCompleteRef = useRef(onComplete);
  const stateRef = useRef(state);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const remainingMs =
    state.status === "running" && state.endAt !== null ? Math.max(0, state.endAt - Date.now()) : state.frozenMs;

  /** Periksa jam: selesaikan jika waktunya habis, jika belum, render ulang. */
  const sync = useCallback(() => {
    const current = stateRef.current;
    if (current.status === "running" && current.endAt !== null && current.endAt <= Date.now()) {
      // Ditandai lebih dulu agar timer dan event visibilitychange tidak memanggil onComplete dua kali.
      stateRef.current = COMPLETED;
      setState(COMPLETED);
      onCompleteRef.current?.();
    } else {
      forceUpdate();
    }
  }, []);

  // Begitu sisa waktu habis, tampil sebagai selesai tanpa menunggu timer; onComplete menyusul lewat sync.
  const status: CountdownStatus = state.status === "running" && remainingMs <= 0 ? "completed" : state.status;
  const delay = state.status === "running" ? getNextTickDelay(remainingMs) : null;

  useEffect(() => {
    if (delay === null) return undefined;
    const timeout = setTimeout(sync, delay);
    return () => clearTimeout(timeout);
  }, [delay, tick, sync]);

  // Timer di tab latar belakang diperlambat browser; sinkronkan begitu tab terlihat lagi.
  useEffect(() => {
    if (state.status !== "running") return undefined;
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [state.status, sync]);

  const start = useCallback(() => {
    setState(createState({ targetAt, durationMs }, true));
  }, [targetAt, durationMs]);

  const pause = useCallback(() => {
    setState((current) =>
      current.status === "running" && current.endAt !== null
        ? { status: "paused", endAt: null, frozenMs: Math.max(0, current.endAt - Date.now()) }
        : current,
    );
  }, []);

  const resume = useCallback(() => {
    setState((current) => {
      if (current.status !== "paused" && current.status !== "idle") return current;
      const endAt = targetAt ?? Date.now() + current.frozenMs;
      return endAt > Date.now() ? { status: "running", endAt, frozenMs: 0 } : COMPLETED;
    });
  }, [targetAt]);

  const reset = useCallback(() => {
    setState(createState({ targetAt, durationMs }, false));
  }, [targetAt, durationMs]);

  return {
    remainingMs,
    parts: getCountdownParts(remainingMs),
    status,
    isRunning: status === "running",
    isComplete: status === "completed",
    isValid,
    start,
    pause,
    resume,
    reset,
  };
}
