import { useEffect, useState } from "react";
import { Link, useRouteError } from "react-router-dom";

import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { PageLoadError } from "@/routes/lazyPage";
import CrashMessage from "./CrashMessage";

const RELOADED_AT_KEY = "page-reloaded-at";
const RELOAD_COOLDOWN_MS = 30_000;

/**
 * Halaman gagal diunduh biasanya karena versi baru sudah dirilis dan file lamanya terhapus, jadi
 * muat ulang sekali untuk mengambil versi baru. Jedanya mencegah muat ulang tanpa henti.
 */
const shouldReload = (error: unknown) =>
  error instanceof PageLoadError &&
  navigator.onLine &&
  Date.now() - Number(sessionStorage.getItem(RELOADED_AT_KEY)) > RELOAD_COOLDOWN_MS;

/** `errorElement` untuk route: tampil saat sebuah halaman gagal dirender. */
export default function ErrorPage() {
  const error = useRouteError();
  const [isReloading] = useState(() => shouldReload(error));
  usePageTitle("Terjadi kesalahan");

  useEffect(() => {
    if (!isReloading) return;
    sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
    window.location.reload();
  }, [isReloading]);

  if (isReloading) return null;

  return (
    <CrashMessage error={error}>
      <Link to="/" className="px-3 py-2.5 text-sm font-medium text-gray-600 hover:underline dark:text-gray-300">
        Kembali ke Dashboard
      </Link>
    </CrashMessage>
  );
}
