import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

import { getErrorMessage } from "@/utils/error.utils";
import StatusMessage, { statusActionClass } from "./StatusMessage";

interface CrashMessageProps {
  error: unknown;
  children?: ReactNode;
}

/** Pesan saat tampilan gagal dirender. Detail teknisnya hanya muncul saat development. */
const CrashMessage = ({ error, children }: CrashMessageProps) => (
  <>
    <StatusMessage
      icon={AlertTriangle}
      title="Terjadi kesalahan"
      description="Halaman ini gagal ditampilkan. Coba muat ulang, dan hubungi admin jika masih terjadi."
    >
      <button type="button" onClick={() => window.location.reload()} className={statusActionClass}>
        Muat ulang
      </button>
      {children}
    </StatusMessage>

    {import.meta.env.DEV && (
      <pre className="mx-auto max-w-2xl overflow-x-auto rounded-lg bg-gray-100 p-4 text-xs text-red-600 dark:bg-white/5 dark:text-red-400">
        {getErrorMessage(error)}
      </pre>
    )}
  </>
);

export default CrashMessage;
