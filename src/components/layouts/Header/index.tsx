import { Menu, PanelLeft } from "lucide-react"
import UIBreadcrumbs from "@/components/shared/molecules/UIBreadcrumbs"
import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher"
import { useIsScrolled } from "@/hooks/shared/useIsScrolled"
import { useAppStore } from "@/stores/appStore"
import AccountMenu from "./AccountMenu"
import { AppearanceButton, AppearanceDrawer } from "./AppearanceSettings"
import MenuSearch from "./MenuSearch"

const iconButtonClass =
  "-ml-2.5 h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5";

/**
 * Header CMS: satu bar setinggi 64px yang menempel di atas konten. Di posisi atas menyatu
 * dengan latar halaman, lalu mendapat latar dan garis bawah saat halaman di-scroll.
 *
 * Dengan menu di top bar, yang menempel di desktop adalah top bar-nya; header ini ikut ter-scroll.
 *
 * Tombol kiri menciutkan sidebar di desktop, dan membuka `MobileSidebar` di bawah `lg`.
 *
 * Jangan beri `backdrop-filter` atau `transform` di sini: keduanya membuat lapisan `fixed`
 * milik `UILanguageSwitcher` hanya seluas header, sehingga klik di luar tidak menutupnya.
 */
export default function Header() {
  const pageTitle = useAppStore((state) => state.pageTitle);
  const isTopbar = useAppStore((state) => state.menuLayout === "topbar");
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const setMobileMenuOpen = useAppStore((state) => state.setMobileMenuOpen);
  const isScrolled = useIsScrolled();

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-colors duration-200 motion-reduce:transition-none ${
        isScrolled ? "border-gray-200 bg-cms-header dark:border-white/10" : "border-transparent bg-cms-page"
      } ${isTopbar ? "lg:relative lg:border-transparent lg:bg-cms-page dark:lg:border-transparent" : ""}`}
    >
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-4 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          data-tour="mobile-menu"
          className={`flex lg:hidden ${iconButtonClass}`}
        >
          <Menu className="h-5 w-5" />
        </button>
        {!isTopbar && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            aria-expanded={!isSidebarCollapsed}
            aria-controls="cms-sidebar"
            className={`hidden lg:flex ${iconButtonClass}`}
          >
            <PanelLeft className="h-5 w-5" />
          </button>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold leading-6">{pageTitle}</p>
          {/* Breadcrumb yang tidak muat memudar di ujungnya, bukan terpotong */}
          <div className="overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%_-_24px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%_-_24px),transparent)] [&_ol]:flex-nowrap [&_ol]:whitespace-nowrap [&_ol]:text-xs">
            <UIBreadcrumbs separator="/" />
          </div>
        </div>

        <MenuSearch />

        {/* Di HP, pilihan bahasa ada di menu geser */}
        <div className="hidden sm:block">
          <UILanguageSwitcher />
        </div>

        {/* Dengan top bar, keduanya pindah ke sana. Drawer-nya tetap di sini. */}
        <div className={`flex shrink-0 items-center gap-2 sm:gap-4 ${isTopbar ? "lg:hidden" : ""}`}>
          <AppearanceButton />
          <AccountMenu />
        </div>
        <AppearanceDrawer />
      </div>
    </header>
  )
}
