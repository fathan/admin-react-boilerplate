import { Outlet } from "react-router-dom"
import Sidebar from "./Sidebar"
import {
  Flex,
  Switch,
  Text,
  IconButton,
  Avatar,
} from "@chakra-ui/react"
import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu"
import { useTheme } from "next-themes"
import { ChevronDown, Moon, Sun } from "lucide-react"
import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher"
import UIBreadcrumbs from "../shared/molecules/UIBreadcrumbs"
import { useAuthStore } from "@/stores/authStore"
import { useAppStore } from "@/stores/appStore";
import { useModal } from "@/providers/modal.providers"

export default function CmsLayout() {
  const { showModal } = useModal();
  const { pageTitle } = useAppStore();
  const { theme, setTheme } = useTheme();

  const onClickHandleLogout = () => {
    showModal({
      title: "Logout",
      content: "Are you sure you want to logout?",
      cancelText: "No",
      cancelColor: "gray",
      confirmText: "Yes",
      confirmColor: "red",
      onConfirm: () => {
        useAuthStore.getState().logout();
      },
    });
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#12110e] flex">
      <Sidebar />

      <div className="flex-1 ml-72">
        <div className="fixed top-0 left-[18rem] right-0 m-8 pt-10 -mt-3 z-50 bg-white dark:bg-[#12110e]">
          <div className="flex justify-between items-center px-6 py-3 h-16 bg-white dark:bg-[#12110e] rounded-2xl border border-gray-200 dark:border-gray-600">
            <Text fontWeight="bold">
              {pageTitle}
            </Text>

            <Flex align="center" gap="4">
              <UILanguageSwitcher />

              {/* Dark Mode Switch */}
              <Flex align="center" gap="2">
                <Text fontSize="sm">
                  {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
                </Text>
                <Switch.Root
                  checked={theme === "dark"}
                  onCheckedChange={(e) =>
                    setTheme(e.checked ? "dark" : "light")
                  }
                >
                  <Switch.HiddenInput />
                  <Switch.Control />
                </Switch.Root>
              </Flex>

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
                  { value: "logout", label: "Logout", color: "red.500", onSelect: onClickHandleLogout },
                ]}
              />
            </Flex>
          </div>

          <div className="mt-4">
            <UIBreadcrumbs separator=">" />
          </div>
        </div>

        {/* Main Content */}
        <main className="pt-36 p-8 bg-white dark:bg-[#12110e]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}