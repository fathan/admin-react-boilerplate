import { FilePlus2, Languages, LogOut, Monitor, Moon, Palette, PenLine, Route, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import type { AppCommand } from "@/components/shared/organisms/AppCommandPalette";
import { COLOR_MODES, THEME_PRESETS } from "@/config/appearance";
import { useConfirmLogout } from "@/hooks/shared/useConfirmLogout";
import { useLanguage } from "@/hooks/shared/useLanguage";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useThemePreset } from "@/hooks/shared/useThemePreset";
import { useAppStore } from "@/stores/appStore";
import { useTourStore } from "@/stores/tourStore";
import { canAccessPath } from "@/utils/access.utils";
import { runThemeTransition } from "@/utils/themeTransition.utils";
import { navGroups } from "../Sidebar/menu";

const MODE_ICONS = { light: Sun, dark: Moon, system: Monitor };
const ICON = "h-4 w-4";

/**
 * Perintah di pencarian Ctrl+K, selain halaman dari menu. `keywords` memuat kata dalam kedua bahasa, supaya perintah
 * ditemukan apa pun bahasa yang aktif.
 */
export const useAppCommands = (): { actions: AppCommand[]; account: AppCommand[] } => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermissions();
  const confirmLogout = useConfirmLogout();
  const { theme, setTheme } = useTheme();
  const { activeId, applyPreset } = useThemePreset();
  const { languages, isActive, switchLanguage } = useLanguage();
  const setAppearanceOpen = useAppStore((state) => state.setAppearanceOpen);
  const startTour = useTourStore((state) => state.startTour);

  const pages = [
    { id: "new-post", path: "/posts/create", label: t("commands.new_post"), icon: <PenLine className={ICON} /> },
    { id: "new-page", path: "/pages/create", label: t("commands.new_page"), icon: <FilePlus2 className={ICON} /> },
  ];

  const actions: Omit<AppCommand, "group">[] = [
    ...pages
      .filter(({ path }) => canAccessPath(navGroups, path, access))
      .map(({ path, ...page }) => ({
        ...page,
        keywords: ["create", "add", "buat", "tambah"],
        onSelect: () => navigate(path),
      })),
    ...COLOR_MODES.filter((mode) => mode !== theme).map((mode) => {
      const Icon = MODE_ICONS[mode];
      return {
        id: `mode-${mode}`,
        label: t(`commands.mode_${mode}`),
        icon: <Icon className={ICON} />,
        keywords: ["mode", "theme", "tema", mode, { light: "terang", dark: "gelap", system: "sistem" }[mode]],
        onSelect: () => runThemeTransition(() => setTheme(mode)),
      };
    }),
    ...THEME_PRESETS.filter(({ id }) => id !== activeId).map((preset) => ({
      id: `preset-${preset.id}`,
      label: t("commands.preset", { name: t(`appearance.presets.${preset.id}`) }),
      icon: <Palette className={ICON} />,
      keywords: ["preset", "theme", "tema", "color", "warna"],
      onSelect: () => applyPreset(preset),
    })),
    {
      id: "appearance",
      label: t("commands.appearance"),
      icon: <Settings className={ICON} />,
      keywords: ["customize", "appearance", "tampilan", "sidebar", "topbar", "menu", "rtl"],
      onSelect: () => setAppearanceOpen(true),
    },
    ...languages
      .filter(({ code }) => !isActive(code))
      .map(({ code, label }) => ({
        id: `language-${code}`,
        label: t("commands.language", { name: label }),
        icon: <Languages className={ICON} />,
        keywords: ["language", "bahasa"],
        onSelect: () => switchLanguage(code),
      })),
    {
      id: "tour",
      label: t("tour.start"),
      icon: <Route className={ICON} />,
      keywords: ["tour", "tur", "help", "bantuan"],
      onSelect: startTour,
    },
  ];

  return {
    actions: actions.map((command) => ({ ...command, group: t("commands.actions") })),
    account: [
      {
        id: "logout",
        group: t("commands.account"),
        label: t("nav.logout"),
        icon: <LogOut className={ICON} />,
        keywords: ["logout", "sign out", "keluar"],
        onSelect: confirmLogout,
      },
    ],
  };
};
