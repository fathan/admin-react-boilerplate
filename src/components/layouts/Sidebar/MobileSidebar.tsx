import { useEffect } from "react";
import { Drawer, Portal, useMediaQuery } from "@chakra-ui/react";
import { X } from "lucide-react";
import { useLocation } from "react-router-dom";

import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher";
import { useAppStore } from "@/stores/appStore";
import { SidebarContent } from ".";

/** Menu geser untuk layar di bawah `lg`, dibuka dari tombol hamburger di header. */
const MobileSidebar = () => {
  const { pathname } = useLocation();
  const isOpen = useAppStore((state) => state.isMobileMenuOpen);
  const setIsOpen = useAppStore((state) => state.setMobileMenuOpen);
  const [isDesktop] = useMediaQuery(["(min-width: 1024px)"], { ssr: false });

  // Tertutup setelah pindah halaman, atau saat layar melebar (mis. tablet diputar).
  useEffect(() => setIsOpen(false), [pathname, isDesktop, setIsOpen]);

  // Link langsung menutup menu, juga saat tujuannya halaman yang sama atau ditahan form.
  const closeOnLinkClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) setIsOpen(false);
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={({ open }) => setIsOpen(open)} placement="start">
      <Portal>
        <Drawer.Backdrop className="bg-black/40 backdrop-blur-sm" />
        <Drawer.Positioner>
          <Drawer.Content
            maxW="72"
            onClick={closeOnLinkClick}
            className="overflow-hidden bg-sidebar"
          >
            <Drawer.Title className="sr-only">Menu</Drawer.Title>

            <SidebarContent
              isCollapsed={false}
              headerAction={
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close menu"
                  className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sidebar-text transition-colors duration-200 hover:bg-sidebar-hover"
                >
                  <X className="h-5 w-5" />
                </button>
              }
            >
              {/* Di HP, header tidak punya ruang untuk pilihan bahasa */}
              <div className="flex shrink-0 items-center border-t border-sidebar-border px-5 py-3 sm:hidden">
                <UILanguageSwitcher align="start" direction="up" />
              </div>
            </SidebarContent>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
};

export default MobileSidebar;
