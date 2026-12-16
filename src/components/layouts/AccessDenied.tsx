import { ShieldX } from "lucide-react";
import { Link } from "react-router-dom";

import { usePageTitle } from "@/hooks/shared/usePageTitle";
import StatusMessage, { statusActionClass } from "./StatusMessage";

export default function AccessDenied() {
  usePageTitle("Akses ditolak");

  return (
    <StatusMessage
      icon={ShieldX}
      title="Akses ditolak"
      description="Role kamu tidak punya akses ke halaman ini. Hubungi admin jika kamu membutuhkannya."
    >
      <Link to="/" className={statusActionClass}>
        Kembali ke Dashboard
      </Link>
    </StatusMessage>
  );
}
