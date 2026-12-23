import { useEffect, useState } from "react";
import { format } from "date-fns";

export interface BaseClockProps {
  /** Pola jam. `"HH:mm:ss"` (default) atau `"HH:mm"`. Jam 24 jam. */
  format?: "HH:mm:ss" | "HH:mm";
  /** Tampilkan tanggal di atas jam, mis. "Jumat, 11 Desember 2026". Default: `false`. */
  showDate?: boolean;
  className?: string;
}

/**
 * Atom jam digital yang berjalan (live). Pembaruan dijadwalkan tepat di awal
 * setiap detik, sehingga angka detik tidak tertinggal. Timer dibersihkan saat unmount.
 */
const BaseClock = ({ format: pattern = "HH:mm:ss", showDate = false, className = "" }: BaseClockProps) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = new Date();
      setNow(current);
      timeout = setTimeout(tick, 1000 - current.getMilliseconds());
    };

    tick();
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className={`inline-flex flex-col ${className}`}>
      {showDate && (
        <span className="text-sm text-gray-500 dark:text-gray-400">{format(now, "EEEE, d MMMM yyyy")}</span>
      )}
      <time dateTime={now.toISOString()} className="font-semibold tabular-nums text-gray-900 dark:text-gray-100">
        {format(now, pattern)}
      </time>
    </div>
  );
};

export default BaseClock;
