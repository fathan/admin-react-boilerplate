import { useEffect, useRef, useState, type ReactNode } from "react";
import { Tabs } from "@chakra-ui/react";

/** Sekitar setengah detik. Sebagian isian, mis. unggah file, tidak punya elemen yang ditandai salah. */
const MAX_FOCUS_ATTEMPTS = 30;

export interface CrudFormTab {
  label: string;
  /** Nama field di tab ini, untuk mengetahui tab mana yang isinya salah. */
  fields: string[];
  content: ReactNode;
}

/** Jumlah isian yang salah. Untuk daftar (`useFieldArray`), dihitung dari semua barisnya. */
const countErrors = (error: unknown): number => {
  if (!error) return 0;
  if (!Array.isArray(error)) return 1;
  const inRows = error.reduce<number>((total, row: object | undefined) => total + Object.keys(row ?? {}).length, 0);
  // `root`: pesan untuk daftarnya sendiri, mis. minimal satu baris
  return inRows + ("root" in error && error.root ? 1 : 0);
};

interface CrudFormTabsProps {
  tabs: CrudFormTab[];
  /** `formState.errors` dari React Hook Form. */
  errors: Record<string, unknown>;
  /** `formState.submitCount`, supaya pemeriksaannya berjalan setiap kali form dikirim. */
  submitCount: number;
  /** Sedang disimpan ke server. Setelah selesai, pesan salah dari server ikut diperiksa. */
  isSubmitting: boolean;
}

/**
 * Bagian form di dalam tab. Semua tab tetap terpasang, jadi isian di tab lain ikut tersimpan dan diperiksa. Jika yang salah
 * ada di tab lain, tab itu dibuka saat form dikirim.
 */
const CrudFormTabs = ({ tabs, errors, submitCount, isSubmitting }: CrudFormTabsProps) => {
  const [active, setActive] = useState("0");
  const rootRef = useRef<HTMLDivElement>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  const errorCounts = tabs.map(({ fields }) => fields.reduce((total, field) => total + countErrors(errors[field]), 0));
  const latest = useRef({ active, errorCounts });
  latest.current = { active, errorCounts };

  // Hanya setelah form dikirim. Saat pengguna sedang memperbaiki isian, tab tidak boleh berpindah sendiri.
  useEffect(() => {
    if (isSubmitting || submitCount === 0) return;
    const { active: current, errorCounts: counts } = latest.current;
    const firstWrong = counts.findIndex((count) => count > 0);
    if (firstWrong < 0 || counts[Number(current)]) return;
    setActive(String(firstWrong));
    setFocusRequest((request) => request + 1);
  }, [submitCount, isSubmitting]);

  // Isian di tab yang tertutup tidak bisa difokus. Panelnya baru terbuka beberapa saat setelah `active` berganti.
  useEffect(() => {
    if (!focusRequest) return;
    let frame = 0;
    let attempts = 0;
    const focusFirstWrong = () => {
      const wrong = rootRef.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden]) [aria-invalid="true"]');
      if (wrong) wrong.focus();
      else if ((attempts += 1) < MAX_FOCUS_ATTEMPTS) frame = requestAnimationFrame(focusFirstWrong);
    };
    frame = requestAnimationFrame(focusFirstWrong);
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  return (
    <Tabs.Root ref={rootRef} value={active} onValueChange={({ value }) => setActive(value)}>
      <Tabs.List className="overflow-x-auto overflow-y-hidden">
        {tabs.map(({ label }, index) => (
          <Tabs.Trigger key={label} value={String(index)} className="shrink-0">
            {label}
            {errorCounts[index]! > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
                <span aria-hidden="true">{errorCounts[index]}</span>
                <span className="sr-only">, {errorCounts[index]} to fix</span>
              </span>
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(({ label, content }, index) => (
        <Tabs.Content key={label} value={String(index)}>
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};

export default CrudFormTabs;
