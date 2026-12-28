import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import BaseKbd from "@/components/shared/atoms/BaseKbd";
import AppCommandPalette, { type AppCommand } from "@/components/shared/organisms/AppCommandPalette";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { navGroups } from "../Sidebar/menu";
import { getMenuPages } from "../Sidebar/menu.utils";
import { useAppCommands } from "./useAppCommands";

const SHORTCUT = /mac/i.test(navigator.userAgent) ? "⌘+K" : "Ctrl+K";

/** Pencarian halaman dari menu sidebar dan perintah aplikasi, dibuka dengan klik atau Ctrl+K. Di HP hanya ikon. */
const MenuSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const access = usePermissions();
  const { t } = useTranslation();
  const { actions, account } = useAppCommands();

  const pages = useMemo<AppCommand[]>(
    () =>
      getMenuPages(navGroups, access).map(({ label, path, icon: Icon, group, parent }) => ({
        id: path,
        label,
        group,
        icon: Icon && <Icon className="h-4 w-4" />,
        keywords: parent ? [parent] : undefined,
        onSelect: () => navigate(path),
      })),
    [access, navigate]
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Search menu"
        data-tour="search"
        className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-lg text-sm text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 md:w-56 md:justify-start 2xl:w-72 md:border md:border-gray-200 md:bg-white md:px-3 md:hover:border-gray-300 md:hover:bg-white dark:md:border-white/10 dark:md:bg-white/5 dark:md:hover:border-white/20"
      >
        <Search className="h-5 w-5 shrink-0 md:h-4 md:w-4" />
        <span className="hidden flex-1 whitespace-nowrap text-left md:inline">Search menu</span>
        <span className="hidden md:inline-flex">
          <BaseKbd keys={SHORTCUT} />
        </span>
      </button>

      <AppCommandPalette
        open={isOpen}
        onOpenChange={setIsOpen}
        commands={[...actions, ...pages, ...account]}
        placeholder={t("commands.placeholder")}
        emptyText={t("commands.empty")}
      />
    </>
  );
};

export default MenuSearch;
