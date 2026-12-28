import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

import { primaryColor } from "@/utils/themeColor.utils";

/** Hanya mode gelapnya yang diganti; mode terang tetap memakai bawaan Chakra. */
const dark = (light: string, value: string) => ({ value: { _light: light, _dark: value } });

/** Biru bawaan Chakra, dipakai selama warna temanya bawaan. */
const BLUE = {
  50: "#eff6ff",
  100: "#dbeafe",
  200: "#bfdbfe",
  300: "#a3cfff",
  400: "#60a5fa",
  500: "#3b82f6",
  600: "#2563eb",
  700: "#173da6",
  800: "#1a3478",
  900: "#14204a",
  950: "#0c142e",
};

/**
 * Bawaan Chakra memakai hitam yang berbeda dari Tailwind. Di sini keduanya disamakan lewat
 * variabel `--dark-*` di `styles/index.css`.
 */
const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // Warna utama aplikasi, mengikuti pilihan user (styles/theme-colors.css)
        primary: Object.fromEntries(
          Object.entries(BLUE).map(([step, hex]) => [step, { value: primaryColor(step, hex) }])
        ),
      },
    },
    semanticTokens: {
      colors: {
        // Pembagiannya sama dengan `colorPalette="blue"` bawaan Chakra
        primary: {
          contrast: dark("white", "white"),
          fg: dark("{colors.primary.700}", "{colors.primary.300}"),
          subtle: dark("{colors.primary.100}", "{colors.primary.900}"),
          muted: dark("{colors.primary.200}", "{colors.primary.800}"),
          emphasized: dark("{colors.primary.300}", "{colors.primary.700}"),
          solid: dark("{colors.primary.600}", "{colors.primary.600}"),
          focusRing: dark("{colors.primary.500}", "{colors.primary.500}"),
          border: dark("{colors.primary.500}", "{colors.primary.400}"),
        },
        bg: {
          DEFAULT: dark("{colors.white}", "var(--dark-page)"),
          panel: dark("{colors.white}", "var(--dark-surface)"),
          subtle: dark("{colors.gray.50}", "var(--dark-subtle)"),
          muted: dark("{colors.gray.100}", "var(--dark-raised)"),
          emphasized: dark("{colors.gray.200}", "var(--dark-hover)"),
        },
        border: {
          DEFAULT: dark("{colors.gray.200}", "rgb(255 255 255 / 0.1)"),
          muted: dark("{colors.gray.100}", "rgb(255 255 255 / 0.06)"),
          subtle: dark("{colors.gray.50}", "rgb(255 255 255 / 0.04)"),
          emphasized: dark("{colors.gray.300}", "rgb(255 255 255 / 0.2)"),
        },
        fg: {
          // Bawaannya hanya 3,9:1 di atas kartu
          subtle: dark("{colors.gray.400}", "#8b8b94"),
        },
        gray: {
          subtle: dark("{colors.gray.100}", "var(--dark-hover)"),
          muted: dark("{colors.gray.200}", "#36352e"),
          emphasized: dark("{colors.gray.300}", "#45443c"),
          border: dark("{colors.gray.200}", "rgb(255 255 255 / 0.1)"),
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
