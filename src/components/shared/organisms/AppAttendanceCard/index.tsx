import { LogIn, LogOut } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseClock from "@/components/shared/atoms/BaseClock";

export interface AppAttendanceCardProps {
  /** Jam masuk hari ini, format "HH:mm". Kosong = belum absen masuk. */
  checkInTime?: string | null;
  /** Jam pulang hari ini, format "HH:mm". */
  checkOutTime?: string | null;
  /** Jam mulai kerja, format "HH:mm". Dipakai untuk menghitung keterlambatan. Default: "09:00". */
  workStart?: string;
  /** Jika `true`, status hari ini adalah cuti dan tombol absen dinonaktifkan. */
  onLeave?: boolean;
  /** Tanggal yang ditampilkan. Default: hari ini. */
  date?: Date;
  /** Lokasi absen, mis. "Kantor Pusat". */
  location?: string;
  /** Sedang menyimpan absen; tombol menampilkan loading. */
  loading?: boolean;
  onCheckIn?: () => void;
  onCheckOut?: () => void;
  className?: string;
}

/** Mengubah "HH:mm" menjadi total menit sejak tengah malam. */
export const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** Durasi dalam menit menjadi teks, mis. 510 -> "8 jam 30 menit". */
export const formatDuration = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} menit`;
  if (minutes === 0) return `${hours} jam`;
  return `${hours} jam ${minutes} menit`;
};

type AttendanceStatus = "idle" | "working" | "done" | "leave";

const statusMeta: Record<AttendanceStatus, { label: string; palette: "gray" | "green" | "blue" | "orange" }> = {
  idle: { label: "Belum absen", palette: "gray" },
  working: { label: "Sedang bekerja", palette: "green" },
  done: { label: "Selesai", palette: "blue" },
  leave: { label: "Cuti", palette: "orange" },
};

/**
 * Organism: kartu absensi harian. Menampilkan jam live, status hari ini,
 * jam masuk dan pulang, durasi kerja, keterlambatan, dan tombol check-in/check-out.
 * Tata letak menumpuk di layar kecil dan berjajar di layar sedang ke atas.
 */
const AppAttendanceCard = ({
  checkInTime = null,
  checkOutTime = null,
  workStart = "09:00",
  onLeave = false,
  date = new Date(),
  location,
  loading = false,
  onCheckIn,
  onCheckOut,
  className = "",
}: AppAttendanceCardProps) => {
  const status: AttendanceStatus = onLeave
    ? "leave"
    : checkOutTime
      ? "done"
      : checkInTime
        ? "working"
        : "idle";

  const lateMinutes =
    checkInTime && toMinutes(checkInTime) > toMinutes(workStart)
      ? toMinutes(checkInTime) - toMinutes(workStart)
      : 0;

  const workedMinutes =
    checkInTime && checkOutTime ? Math.max(toMinutes(checkOutTime) - toMinutes(checkInTime), 0) : null;

  const meta = statusMeta[status];

  return (
    <section
      aria-label="Absensi hari ini"
      className={`w-full max-w-2xl rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-dark-surface p-4 shadow-sm sm:p-6 ${className}`}
    >
      {/* Header: tanggal, status, dan jam */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{format(date, "EEEE, d MMMM yyyy", { locale: localeId })}</p>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Absensi hari ini</h3>
          {location && <p className="text-sm text-gray-500 dark:text-gray-400">{location}</p>}
        </div>
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <BaseBadge colorPalette={meta.palette} variant="subtle" size="md">
            {meta.label}
          </BaseBadge>
          <div className="text-xl font-bold sm:text-2xl">
            <BaseClock format="HH:mm:ss" />
          </div>
        </div>
      </div>

      {/* Ringkasan: masuk, pulang, durasi */}
      <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-gray-50 dark:bg-white/5 p-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Masuk</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-gray-100">{checkInTime ?? "--:--"}</dd>
          {lateMinutes > 0 && (
            <dd className="mt-1">
              <BaseBadge colorPalette="orange" variant="subtle" size="sm">
                Terlambat {formatDuration(lateMinutes)}
              </BaseBadge>
            </dd>
          )}
        </div>
        <div className="rounded-lg bg-gray-50 dark:bg-white/5 p-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Pulang</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-gray-100">{checkOutTime ?? "--:--"}</dd>
        </div>
        <div className="rounded-lg bg-gray-50 dark:bg-white/5 p-3">
          <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Durasi kerja</dt>
          <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
            {workedMinutes !== null
              ? formatDuration(workedMinutes)
              : checkInTime
                ? "Sedang berjalan"
                : "-"}
          </dd>
        </div>
      </dl>

      {/* Aksi: tombol penuh di layar kecil, sejajar di layar lebih lebar */}
      <div className="mt-5">
        {status === "idle" && (
          <BaseButton
            colorPalette="green"
            size="lg"
            width="full"
            leftIcon={<LogIn className="h-4 w-4" />}
            isLoading={loading}
            loadingText="Menyimpan..."
            disabled={onLeave}
            onClick={onCheckIn}
          >
            Check In
          </BaseButton>
        )}
        {status === "working" && (
          <BaseButton
            colorPalette="red"
            variant="outline"
            size="lg"
            width="full"
            leftIcon={<LogOut className="h-4 w-4" />}
            isLoading={loading}
            loadingText="Menyimpan..."
            onClick={onCheckOut}
          >
            Check Out
          </BaseButton>
        )}
        {status === "done" && (
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">Absensi hari ini sudah selesai. Sampai jumpa besok.</p>
        )}
        {status === "leave" && (
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">Anda sedang cuti, tidak perlu absen.</p>
        )}
      </div>
    </section>
  );
};

export default AppAttendanceCard;
