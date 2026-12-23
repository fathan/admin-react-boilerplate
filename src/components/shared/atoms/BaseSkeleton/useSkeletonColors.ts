import { useChakraContext } from "@chakra-ui/react";

/** Ubah token Chakra menjadi variabel CSS. Warna CSS biasa dikembalikan apa adanya. Bawaannya di `styles/index.css`. */
export const useSkeletonColors = (color?: string, highlightColor?: string) => {
  const { token } = useChakraContext();
  const resolve = (value: string): string => token.var(`colors.${value}`, value);
  const base = color ? resolve(color) : "var(--skeleton-color)";

  return {
    base,
    highlight: highlightColor
      ? resolve(highlightColor)
      : color
        ? `color-mix(in srgb, ${base}, transparent 55%)`
        : "var(--skeleton-shine-color)",
  };
};
