import { Switch } from "@chakra-ui/react";
import { Monitor, Moon, RotateCcw, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { AppDrawer } from "@/components/shared/organisms/AppDrawer";
import {
  COLOR_MODES,
  CONTENT_WIDTHS,
  DEFAULT_COLOR_MODE,
  DIRECTIONS,
  SIDEBAR_STYLES,
} from "@/config/appearance";
import { THEME_COLORS } from "@/config/themeColors";
import { useAppStore } from "@/stores/appStore";
import { runThemeTransition } from "@/utils/themeTransition.utils";
import { AccentColorOptions, AppearanceOptions } from "./AppearanceOptions";
import { ThemePresetOptions } from "./ThemePresetOptions";

const MODE_ICONS = { light: Sun, dark: Moon, system: Monitor };

/** Isi drawer. Setiap pilihan langsung berlaku dan tersimpan. */
const AppearanceForm = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const themeColor = useAppStore((state) => state.themeColor);
  const sidebarStyle = useAppStore((state) => state.sidebarStyle);
  const isSidebarCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const contentWidth = useAppStore((state) => state.contentWidth);
  const direction = useAppStore((state) => state.direction);
  const setAppearance = useAppStore((state) => state.setAppearance);

  return (
    <div className="space-y-7">
      <ThemePresetOptions />

      <AppearanceOptions
        label={t("appearance.color_mode")}
        value={theme}
        onChange={(value) => runThemeTransition(() => setTheme(value))}
        options={COLOR_MODES.map((value) => ({
          value,
          label: t(`appearance.modes.${value}`),
          icon: MODE_ICONS[value],
        }))}
      />

      <AccentColorOptions
        label={t("appearance.accent_color")}
        value={themeColor}
        onChange={(value) => runThemeTransition(() => setAppearance({ themeColor: value }))}
        options={THEME_COLORS.map((value) => ({ value, label: t(`appearance.colors.${value}`) }))}
      />

      <div>
        <AppearanceOptions
          label={t("appearance.sidebar")}
          value={sidebarStyle}
          onChange={(value) => runThemeTransition(() => setAppearance({ sidebarStyle: value }))}
          options={SIDEBAR_STYLES.map((value) => ({ value, label: t(`appearance.sidebars.${value}`) }))}
        />
        {/* Di bawah `lg`, sidebar berupa menu geser yang tidak bisa diciutkan */}
        <Switch.Root
          checked={isSidebarCollapsed}
          onCheckedChange={({ checked }) => setAppearance({ isSidebarCollapsed: checked })}
          colorPalette="primary"
          className="mt-3 hidden w-full justify-between lg:flex"
        >
          <Switch.Label className="font-normal">{t("appearance.collapsed")}</Switch.Label>
          <Switch.HiddenInput />
          <Switch.Control />
        </Switch.Root>
      </div>

      {/* Layar di bawah `lg` selalu lebih sempit dari lebar "boxed" */}
      <AppearanceOptions
        className="hidden lg:block"
        label={t("appearance.content_width")}
        value={contentWidth}
        onChange={(value) => setAppearance({ contentWidth: value })}
        options={CONTENT_WIDTHS.map((value) => ({ value, label: t(`appearance.widths.${value}`) }))}
      />

      <AppearanceOptions
        label={t("appearance.direction")}
        value={direction}
        onChange={(value) => setAppearance({ direction: value })}
        options={DIRECTIONS.map((value) => ({ value, label: value.toUpperCase() }))}
      />
    </div>
  );
};

/** Tombol di header beserta drawer pengaturan tampilan untuk seluruh aplikasi. */
const AppearanceSettings = () => {
  const isOpen = useAppStore((state) => state.isAppearanceOpen);
  const setIsOpen = useAppStore((state) => state.setAppearanceOpen);
  const { t } = useTranslation();
  const { setTheme } = useTheme();
  const resetAppearance = useAppStore((state) => state.resetAppearance);

  const reset = () =>
    runThemeTransition(() => {
      resetAppearance();
      setTheme(DEFAULT_COLOR_MODE);
    });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t("appearance.open")}
        aria-haspopup="dialog"
        data-tour="appearance"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
      >
        <Settings className="h-5 w-5" />
      </button>

      <AppDrawer
        open={isOpen}
        onOpenChange={setIsOpen}
        size="xs"
        className="max-w-[22.5rem]"
        title={t("appearance.title")}
        description={t("appearance.description")}
        divided
        backdrop="clear"
        footer={
          <BaseButton variant="outline" width="full" leftIcon={<RotateCcw />} onClick={reset}>
            {t("appearance.reset")}
          </BaseButton>
        }
      >
        <AppearanceForm />
      </AppDrawer>
    </>
  );
};

export default AppearanceSettings;
