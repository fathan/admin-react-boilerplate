import { useId, useState } from "react";
import { RotateCcw, Settings } from "lucide-react";
import { useTheme } from "next-themes";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UIRadioCardGroup from "@/components/shared/molecules/UIRadioCardGroup";
import UIThemeSwitch from "@/components/shared/molecules/UIThemeSwitch";
import { AppDrawer } from "@/components/shared/organisms/AppDrawer";
import { isThemeColor, THEME_COLORS } from "@/config/themeColors";
import { useAppStore } from "@/stores/appStore";

// `data-theme-color` di swatch membuatnya memakai warnanya sendiri, bukan warna tema aktif.
const COLOR_ITEMS = THEME_COLORS.map(({ id, label }) => ({
  value: id,
  label,
  icon: (
    <span
      aria-hidden="true"
      data-theme-color={id}
      className={`block h-8 w-8 rounded-full ${
        id === "default" ? "border-8 border-white bg-digital-blue-500 ring-1 ring-gray-300" : "bg-digital-blue-500"
      }`}
    />
  ),
}));

/** Tombol di header beserta drawer pengaturan tampilan untuk seluruh aplikasi. */
const AppearanceSettings = () => {
  const [isOpen, setIsOpen] = useState(false);
  const colorLabelId = useId();
  const { setTheme } = useTheme();
  const themeColor = useAppStore((state) => state.themeColor);
  const setThemeColor = useAppStore((state) => state.setThemeColor);
  const resetThemeColor = useAppStore((state) => state.resetThemeColor);

  const reset = () => {
    resetThemeColor();
    // Bawaan aplikasi mengikuti mode perangkat.
    setTheme("system");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Appearance settings"
        aria-haspopup="dialog"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
      >
        <Settings className="h-5 w-5" />
      </button>

      <AppDrawer
        open={isOpen}
        onOpenChange={setIsOpen}
        size="xs"
        title="Appearance"
        footer={
          <BaseButton variant="outline" width="full" leftIcon={<RotateCcw />} onClick={reset}>
            Reset to default
          </BaseButton>
        }
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Dark mode</span>
            <UIThemeSwitch />
          </div>

          <div role="group" aria-labelledby={colorLabelId}>
            <p id={colorLabelId} className="mb-3 text-sm font-medium">
              Theme color
            </p>
            <UIRadioCardGroup
              name="themeColor"
              value={themeColor}
              onChange={(value) => isThemeColor(value) && setThemeColor(value)}
              items={COLOR_ITEMS}
              colorPalette="primary"
              columns={2}
            />
          </div>
        </div>
      </AppDrawer>
    </>
  );
};

export default AppearanceSettings;
