import type { ElementType, ReactNode } from "react";

interface StatusMessageProps {
  icon: ElementType;
  title: string;
  description: string;
  /** Tombol atau link untuk langkah berikutnya. */
  children?: ReactNode;
}

export const statusActionClass =
  "inline-block rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700";

/**
 * Pesan satu halaman, misalnya akses ditolak atau terjadi kesalahan. Sengaja tanpa Chakra
 * dan router, supaya tetap bisa tampil saat provider-nya yang bermasalah.
 */
const StatusMessage = ({ icon: Icon, title, description, children }: StatusMessageProps) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-500/10">
      <Icon className="h-7 w-7" />
    </div>

    <h1 className="text-xl font-semibold">{title}</h1>
    <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">{description}</p>

    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>
  </div>
);

export default StatusMessage;
