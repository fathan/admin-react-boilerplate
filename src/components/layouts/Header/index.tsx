import {
  Avatar,
  Flex,
  IconButton,
  Text,
} from "@chakra-ui/react"
import { ChevronDown, Menu } from "lucide-react"
import UIBreadcrumbs from "@/components/shared/molecules/UIBreadcrumbs"
import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu"
import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher"
import UIThemeSwitch from "@/components/shared/molecules/UIThemeSwitch"
import { useConfirmLogout } from "@/hooks/shared/useConfirmLogout"
import { useIsScrolled } from "@/hooks/shared/useIsScrolled"
import { useAppStore } from "@/stores/appStore"

/**
 * Header CMS. Di posisi atas tampil sebagai bar rounded dengan breadcrumb di bawahnya.
 * Saat halaman di-scroll, bar menempel ke tepi atas, lebih pendek, dan hanya menyisakan
 * garis bawah, sedangkan breadcrumb naik ke dalam bar tepat di bawah judul.
 *
 * Di bawah `lg` ada tombol hamburger untuk membuka `MobileSidebar`.
 */
export default function Header() {
  const confirmLogout = useConfirmLogout();
  const pageTitle = useAppStore((state) => state.pageTitle);
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const setMobileMenuOpen = useAppStore((state) => state.setMobileMenuOpen);
  const isScrolled = useIsScrolled();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-white dark:bg-[#12110e] transition-[left,padding] duration-300 ease-in-out motion-reduce:transition-none ${
        isSidebarCollapsed ? "lg:left-[77px]" : "lg:left-72"
      } ${isScrolled ? "px-0 pt-0" : "px-4 pt-4 lg:px-8 lg:pt-7"}`}
    >
      <div
        className={`flex justify-between items-center gap-3 border transition-[height,padding,border-radius,border-color] duration-300 ease-in-out motion-reduce:transition-none ${
          isScrolled
            ? "h-14 px-4 lg:px-8 rounded-none border-transparent border-b-gray-200 dark:border-b-gray-700"
            : "h-16 px-4 lg:px-6 rounded-2xl border-gray-200 dark:border-gray-600"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-white/5 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Text
            fontWeight="bold"
            className={`truncate transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
              isScrolled ? "-translate-y-2.5" : ""
            }`}
          >
            {pageTitle}
          </Text>
        </div>

        <Flex align="center" gap="4">
          {/* Di HP, keduanya ada di menu geser */}
          <div className="hidden items-center gap-4 sm:flex">
            <UILanguageSwitcher />
            <UIThemeSwitch />
          </div>

          {/* Avatar Dropdown */}
          <UIDropdownMenu
            width="52"
            trigger={
              <IconButton variant="plain">
                <Flex align="center" gap="2">
                  <Avatar.Root size="sm">
                    <Avatar.Fallback name="Admin User" />
                  </Avatar.Root>
                  <ChevronDown size={16} />
                </Flex>
              </IconButton>
            }
            items={[
              { value: "logout", label: "Logout", color: "red.500", onSelect: confirmLogout },
            ]}
          />
        </Flex>
      </div>

      {/* Saat di dalam bar, breadcrumb diapit tombol menu (kiri, di bawah `lg`) dan kontrol (kanan) */}
      <div
        className={`absolute transition-[top,left] duration-300 ease-in-out motion-reduce:transition-none ${
          isScrolled
            ? "top-[30px] left-[64px] right-28 sm:right-80 lg:left-8 overflow-hidden [&_ol]:flex-nowrap [&_ol]:whitespace-nowrap"
            : "top-[92px] left-4 right-4 lg:top-[108px] lg:left-8 lg:right-8"
        }`}
      >
        <UIBreadcrumbs separator=">" />
      </div>
    </header>
  )
}
