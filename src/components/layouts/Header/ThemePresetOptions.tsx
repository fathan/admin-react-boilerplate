import { useId } from "react";
import { useTranslation } from "react-i18next";

import { THEME_PRESETS, type ThemePreset } from "@/config/appearance";
import { useThemePreset } from "@/hooks/shared/useThemePreset";
import { OPTION_FOCUS, OPTION_SELECTED, OPTION_UNSELECTED } from "./AppearanceOptions";

const SIDEBAR_CLASS = {
  light: { light: "bg-white", dark: "bg-[#23221d]" },
  dark: { light: "bg-[#171613]", dark: "bg-[#050504]" },
  brand: { light: "bg-digital-blue-700", dark: "bg-digital-blue-900" },
};

/** Gambar kecil halaman dengan sidebar, kartu, dan tombol berwarna aksen. */
const PresetPreview = ({ colorMode, themeColor, sidebarStyle }: ThemePreset) => {
  const isDark = colorMode === "dark";
  const line = isDark ? "bg-white/20" : "bg-gray-200";

  return (
    <span
      aria-hidden="true"
      data-theme-color={themeColor}
      className={`flex h-12 w-full overflow-hidden rounded border ${
        isDark ? "border-white/15 bg-[#0e0d0b]" : "border-gray-200 bg-gray-50"
      }`}
    >
      <span className={`w-1/4 ${SIDEBAR_CLASS[sidebarStyle][colorMode]}`} />
      <span className="flex flex-1 flex-col justify-between p-1.5">
        <span className={`h-1 w-3/4 rounded-full ${line}`} />
        <span className={`h-1 w-1/2 rounded-full ${line}`} />
        <span className="h-2.5 w-1/2 rounded-sm bg-digital-blue-500" />
      </span>
    </span>
  );
};

/** Pilihan kombinasi siap pakai untuk mode warna, warna aksen, dan sidebar. */
export const ThemePresetOptions = () => {
  const { t } = useTranslation();
  const { activeId, applyPreset } = useThemePreset();
  const id = useId();

  return (
    <div role="radiogroup" aria-labelledby={id}>
      <p id={id} className="mb-2 text-sm font-medium">
        {t("appearance.preset")}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {THEME_PRESETS.map((preset) => (
          <label
            key={preset.id}
            className={`relative flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-1.5 pb-2 text-xs transition-colors duration-200 ${OPTION_FOCUS} ${
              activeId === preset.id ? OPTION_SELECTED : OPTION_UNSELECTED
            }`}
          >
            <input
              type="radio"
              name={id}
              value={preset.id}
              checked={activeId === preset.id}
              onChange={() => applyPreset(preset)}
              className="sr-only"
            />
            <PresetPreview {...preset} />
            {t(`appearance.presets.${preset.id}`)}
          </label>
        ))}
      </div>
    </div>
  );
};
