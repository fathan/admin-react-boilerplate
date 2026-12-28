import { useTheme } from "next-themes";

import { THEME_PRESETS, type ThemePreset } from "@/config/appearance";
import { useAppStore } from "@/stores/appStore";
import { runThemeTransition } from "@/utils/themeTransition.utils";

/** Preset yang cocok dengan tampilan saat ini, dan cara memasangnya. Lebar konten dan arah tulisan tidak diubah. */
export const useThemePreset = () => {
  const { theme, setTheme } = useTheme();
  const themeColor = useAppStore((state) => state.themeColor);
  const sidebarStyle = useAppStore((state) => state.sidebarStyle);
  const setAppearance = useAppStore((state) => state.setAppearance);

  const activeId = THEME_PRESETS.find(
    (preset) =>
      preset.colorMode === theme && preset.themeColor === themeColor && preset.sidebarStyle === sidebarStyle
  )?.id;

  const applyPreset = (preset: ThemePreset) =>
    runThemeTransition(() => {
      setAppearance({ themeColor: preset.themeColor, sidebarStyle: preset.sidebarStyle });
      setTheme(preset.colorMode);
    });

  return { activeId, applyPreset };
};
