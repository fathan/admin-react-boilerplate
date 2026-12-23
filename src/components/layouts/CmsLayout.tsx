import { useRef } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom"
import Header from "./Header"
import Sidebar from "./Sidebar"
import MobileSidebar from "./Sidebar/MobileSidebar"
import AppIdleTimeout from "@/components/shared/organisms/AppIdleTimeout";
import { useSyncProfile } from "@/hooks/api/profile";
import { useAppStore } from "@/stores/appStore";

/** Logout otomatis setelah 15 menit tidak aktif, dengan peringatan 1 menit sebelumnya. */
const IDLE_TIMEOUT_SECONDS = 15 * 60;
const IDLE_PROMPT_SECONDS = 60;

export default function CmsLayout() {
  useSyncProfile();
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const mainRef = useRef<HTMLElement>(null);

  // Fokus dipindah langsung supaya URL tidak ikut berubah menjadi `#main-content`.
  const skipToContent = (event: React.MouseEvent) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-dark-page">
      <a
        href="#main-content"
        onClick={skipToContent}
        className="sr-only z-50 rounded-lg bg-digital-blue-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <Sidebar />
      <MobileSidebar />

      {/* `min-w-0`: konten lebar (mis. tabel) digeser di dalam kotaknya, bukan melebarkan halaman */}
      <div
        className={`min-w-0 flex-1 transition-[margin-left] duration-300 ease-in-out motion-reduce:transition-none ${
          isSidebarCollapsed ? "lg:ml-[69px]" : "lg:ml-64"
        }`}
      >
        <Header />

        {/* Batas lebar baru terasa di monitor di atas 1920px */}
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[116rem] scroll-mt-16 px-4 pb-8 pt-4 outline-none lg:px-8 lg:pt-6"
        >
          <Outlet />
        </main>
      </div>

      {/* Halaman baru mulai dari atas; tombol Back kembali ke posisi sebelumnya */}
      <ScrollRestoration />

      <AppIdleTimeout timeout={IDLE_TIMEOUT_SECONDS} promptBefore={IDLE_PROMPT_SECONDS} />
    </div>
  )
}
