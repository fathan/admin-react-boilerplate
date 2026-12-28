import { Avatar } from "@chakra-ui/react"
import { ChevronDown, LogOut, Menu, PanelLeft, Route, UserRound } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import UIBreadcrumbs from "@/components/shared/molecules/UIBreadcrumbs"
import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu"
import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher"
import { useConfirmLogout } from "@/hooks/shared/useConfirmLogout"
import { useIsScrolled } from "@/hooks/shared/useIsScrolled"
import { useAppStore } from "@/stores/appStore"
import { useAuthStore } from "@/stores/authStore"
import { useTourStore } from "@/stores/tourStore"
import { getRoleLabel } from "@/utils/access.utils"
import AppearanceSettings from "./AppearanceSettings"
import MenuSearch from "./MenuSearch"

const iconButtonClass =
  "-ml-2.5 h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5";

/**
 * Header CMS: satu bar setinggi 64px yang menempel di atas konten. Di posisi atas menyatu
 * dengan latar halaman, lalu mendapat latar dan garis bawah saat halaman di-scroll.
 *
 * Tombol kiri menciutkan sidebar di desktop, dan membuka `MobileSidebar` di bawah `lg`.
 *
 * Jangan beri `backdrop-filter` atau `transform` di sini: keduanya membuat lapisan `fixed`
 * milik `UILanguageSwitcher` hanya seluas header, sehingga klik di luar tidak menutupnya.
 */
export default function Header() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const startTour = useTourStore((state) => state.startTour);
  const confirmLogout = useConfirmLogout();
  const pageTitle = useAppStore((state) => state.pageTitle);
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const setMobileMenuOpen = useAppStore((state) => state.setMobileMenuOpen);
  const user = useAuthStore((state) => state.user);
  const roleLabel = user ? getRoleLabel(user.role) : "";
  const isScrolled = useIsScrolled();
  const userName = user?.name ?? "User";

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-colors duration-200 motion-reduce:transition-none ${
        isScrolled ? "border-gray-200 bg-cms-header dark:border-white/10" : "border-transparent bg-cms-page"
      }`}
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

        <AppearanceSettings />

        <UIDropdownMenu
          width="56"
          groupLabel={
            <>
              <span className="block truncate">{userName}</span>
              <span className="block truncate text-xs font-normal text-gray-500 dark:text-gray-400">
                {user?.email}
              </span>
            </>
          }
          trigger={
            <button
              type="button"
              aria-label={`Account menu for ${userName}`}
              className="flex shrink-0 items-center gap-2 rounded-lg p-1 text-left transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-white/5"
            >
              <Avatar.Root size="sm">
                <Avatar.Fallback name={userName} />
                {user?.avatar_url && <Avatar.Image src={user.avatar_url} alt="" />}
              </Avatar.Root>
              <span className="hidden max-w-36 leading-tight 2xl:block">
                <span className="block truncate text-sm font-medium">{userName}</span>
                <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{roleLabel}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </button>
          }
          items={[
            {
              value: "profile",
              label: "My profile",
              icon: <UserRound className="h-4 w-4" />,
              onSelect: () => navigate("/profile"),
            },
            {
              value: "tour",
              label: t("tour.start"),
              icon: <Route className="h-4 w-4" />,
              onSelect: startTour,
            },
            {
              value: "logout",
              label: "Logout",
              icon: <LogOut className="h-4 w-4" />,
              color: "fg.error",
              onSelect: confirmLogout,
            },
          ]}
        />
      </div>
    </header>
  )
}
