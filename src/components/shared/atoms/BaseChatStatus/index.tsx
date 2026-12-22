import { AlertCircle, Check, CheckCheck, Clock, type LucideIcon } from "lucide-react";

export type ChatStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export interface BaseChatStatusProps {
  status: ChatStatus;
  /** Tampilkan teksnya juga. Tanpa ini, teks hanya untuk pembaca layar. */
  hasLabel?: boolean;
  className?: string;
}

const STATUS: Record<ChatStatus, { icon: LucideIcon; label: string; className: string }> = {
  sending: { icon: Clock, label: "Mengirim", className: "" },
  sent: { icon: Check, label: "Terkirim", className: "" },
  delivered: { icon: CheckCheck, label: "Diterima", className: "" },
  read: { icon: CheckCheck, label: "Dibaca", className: "text-digital-blue-600 dark:text-digital-blue-300" },
  failed: { icon: AlertCircle, label: "Gagal dikirim", className: "text-red-600 dark:text-red-400" },
};

/** Atom: status pengiriman pesan keluar. */
const BaseChatStatus = ({ status, hasLabel = false, className = "" }: BaseChatStatusProps) => {
  const { icon: Icon, label, className: tone } = STATUS[status];

  return (
    <span className={`inline-flex items-center gap-1 ${tone} ${className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className={hasLabel ? "" : "sr-only"}>{label}</span>
    </span>
  );
};

export default BaseChatStatus;
