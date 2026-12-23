import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

/** Hanya mode gelapnya yang diganti; mode terang tetap memakai bawaan Chakra. */
const dark = (light: string, value: string) => ({ value: { _light: light, _dark: value } });

/**
 * Bawaan Chakra memakai hitam yang berbeda dari Tailwind. Di sini keduanya disamakan lewat
 * variabel `--dark-*` di `styles/index.css`.
 */
const config = defineConfig({
  theme: {
    semanticTokens: {
      colors: {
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
