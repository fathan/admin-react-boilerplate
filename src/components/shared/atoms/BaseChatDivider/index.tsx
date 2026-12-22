import type { ReactNode } from "react";

export interface BaseChatDividerProps {
  children: ReactNode;
  /** `date` untuk tanggal, `unread` untuk batas pesan baru, `system` untuk kejadian. Default: `"date"`. */
  variant?: "date" | "unread" | "system";
}

const LINE = "h-px flex-1";

/** Atom: pemisah di antara pesan, mis. tanggal atau "Rani bergabung". */
const BaseChatDivider = ({ children, variant = "date" }: BaseChatDividerProps) => {
  if (variant === "system") {
    return <p className="px-6 text-center text-xs text-gray-600 dark:text-gray-400">{children}</p>;
  }

  const isUnread = variant === "unread";
  const line = `${LINE} ${isUnread ? "bg-red-500/60" : "bg-gray-200 dark:bg-white/10"}`;

  return (
    <div
      className={`flex items-center gap-3 text-xs font-medium ${
        isUnread ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"
      }`}
    >
      <span aria-hidden="true" className={line} />
      {children}
      <span aria-hidden="true" className={line} />
    </div>
  );
};

export default BaseChatDivider;
