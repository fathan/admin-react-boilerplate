import { forwardRef } from "react";
import { ButtonGroup, type ButtonGroupProps } from "@chakra-ui/react";

export interface BaseButtonGroupProps extends ButtonGroupProps {
  /** Nama grup untuk pembaca layar, mis. `"Aksi dokumen"`. */
  ariaLabel: string;
  /** Grup selebar kontainer dan lebar tombol dibagi rata. Default: `false`. */
  isFullWidth?: boolean;
}

/**
 * Atom pengelompokan tombol. `variant`, `size`, dan `colorPalette` berlaku untuk semua
 * tombol di dalamnya, kecuali tombol yang mengatur nilainya sendiri.
 */
const BaseButtonGroup = forwardRef<HTMLDivElement, BaseButtonGroupProps>(function BaseButtonGroup(
  { ariaLabel, isFullWidth = false, orientation = "horizontal", attached, variant = "solid", ...rest },
  ref
) {
  const isVertical = orientation === "vertical";
  // Tombol tanpa garis tepi menyatu saat menempel, jadi diberi garis pemisah.
  const needsDivider = attached && (variant === "solid" || variant === "subtle");

  return (
    <ButtonGroup
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      orientation={orientation}
      attached={attached}
      variant={variant}
      grow={isFullWidth}
      width={isFullWidth ? "full" : "fit-content"}
      align={isVertical ? "stretch" : undefined}
      css={
        needsDivider
          ? { "& > * + *": { [isVertical ? "borderTopColor" : "borderInlineStartColor"]: "bg" } }
          : undefined
      }
      {...rest}
    />
  );
});

export default BaseButtonGroup;
