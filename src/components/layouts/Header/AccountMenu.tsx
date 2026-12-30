import { Avatar } from "@chakra-ui/react";
import { ChevronDown, LogOut, Route, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu";
import { useConfirmLogout } from "@/hooks/shared/useConfirmLogout";
import { useAuthStore } from "@/stores/authStore";
import { useTourStore } from "@/stores/tourStore";
import { getRoleLabel } from "@/utils/access.utils";
import { focusClass } from "../Sidebar/menu.styles";

/** Avatar user beserta menu akunnya. `isOnTopbar` memakai warna top bar, yang mengikuti pilihan gaya menu. */
const AccountMenu = ({ isOnTopbar = false }: { isOnTopbar?: boolean }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const startTour = useTourStore((state) => state.startTour);
  const confirmLogout = useConfirmLogout();
  const user = useAuthStore((state) => state.user);
  const roleLabel = user ? getRoleLabel(user.role) : "";
  const userName = user?.name ?? "User";
  const mutedClass = isOnTopbar ? "text-sidebar-muted" : "text-gray-500 dark:text-gray-400";

  return (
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
          className={`flex shrink-0 items-center gap-2 rounded-lg p-1 text-left transition-colors duration-200 ${
            isOnTopbar ? `text-sidebar-title hover:bg-sidebar-hover ${focusClass}` : "hover:bg-gray-100 dark:hover:bg-white/5"
          }`}
        >
          <Avatar.Root size="sm">
            <Avatar.Fallback name={userName} />
            {user?.avatar_url && <Avatar.Image src={user.avatar_url} alt="" />}
          </Avatar.Root>
          <span className="hidden max-w-36 leading-tight 2xl:block">
            <span className="block truncate text-sm font-medium">{userName}</span>
            <span className={`block truncate text-xs ${mutedClass}`}>{roleLabel}</span>
          </span>
          <ChevronDown className={`h-4 w-4 ${mutedClass}`} />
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
  );
};

export default AccountMenu;
