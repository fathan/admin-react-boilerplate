import { Outlet } from "react-router-dom"
import Header from "./Header"
import Sidebar from "./Sidebar"
import MobileSidebar from "./Sidebar/MobileSidebar"
import { useAppStore } from "@/stores/appStore";

export default function CmsLayout() {
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);

  return (
    <div className="min-h-screen bg-white dark:bg-[#12110e] flex">
      <Sidebar />
      <MobileSidebar />

      {/* `min-w-0`: konten lebar (mis. tabel) digeser di dalam kotaknya, bukan melebarkan halaman */}
      <div
        className={`min-w-0 flex-1 transition-[margin-left] duration-300 ease-in-out motion-reduce:transition-none ${
          isSidebarCollapsed ? "lg:ml-[77px]" : "lg:ml-72"
        }`}
      >
        <Header />

        {/* Main Content: padding atas menyediakan ruang untuk header yang bersifat fixed */}
        <main className="px-4 pt-32 pb-8 lg:px-8 lg:pt-36 bg-white dark:bg-[#12110e]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
