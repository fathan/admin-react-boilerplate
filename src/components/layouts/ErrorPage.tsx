import { Link, useRouteError } from "react-router-dom";

import { usePageTitle } from "@/hooks/shared/usePageTitle";
import CrashMessage from "./CrashMessage";

/** `errorElement` untuk route: tampil saat sebuah halaman gagal dirender. */
export default function ErrorPage() {
  const error = useRouteError();
  usePageTitle("Terjadi kesalahan");

  return (
    <CrashMessage error={error}>
      <Link to="/" className="px-3 py-2.5 text-sm font-medium text-gray-600 hover:underline dark:text-gray-300">
        Kembali ke Dashboard
      </Link>
    </CrashMessage>
  );
}
