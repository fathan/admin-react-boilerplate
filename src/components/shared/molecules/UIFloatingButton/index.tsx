import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "@chakra-ui/react";

import UIMenu, { type UIMenuItem } from "@/components/shared/molecules/UIMenu";

export type UIFloatingButtonPlacement = "top-start" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end";

/** Item `UIMenu` dengan `onClick` sendiri. */
export interface UIFloatingButtonAction extends UIMenuItem {
  onClick?: () => void;
}

export interface UIFloatingButtonProps extends Omit<ButtonProps, "children" | "position"> {
  /** Nama tombol. Dibaca pembaca layar, dan tampil sebagai teks saat `isExtended`. */
  label: string;
  icon: ReactNode;
  /** Tampilkan `label` di samping ikon. Default: `false`. */
  isExtended?: boolean;
  /** Default: `"bottom-end"`. */
  placement?: UIFloatingButtonPlacement;
  /** Jarak dari tepi, memakai token spacing Chakra. Default: `6`. */
  offset?: ButtonProps["bottom"];
  /** `fixed` menempel di layar, `absolute` di induk yang `position: relative`. Default: `"fixed"`. */
  strategy?: "fixed" | "absolute";
  /** Jika diisi, tombol membuka menu berisi aksi ini dan `onClick` tidak dipakai. */
  actions?: UIFloatingButtonAction[];
}

const getInset = (placement: UIFloatingButtonPlacement, offset: ButtonProps["bottom"]): ButtonProps => {
  const [side, align] = placement.split("-");
  return {
    ...(side === "top" ? { top: offset } : { bottom: offset }),
    ...(align === "start" && { insetStart: offset }),
    ...(align === "end" && { insetEnd: offset }),
    ...(align === "center" && { insetStart: "50%", translate: "-50% 0" }),
  };
};

/**
 * Molecule: tombol aksi utama yang mengambang di atas halaman, dengan menu aksi opsional.
 */
const UIFloatingButton = forwardRef<HTMLButtonElement, UIFloatingButtonProps>(function UIFloatingButton(
  {
    label,
    icon,
    isExtended = false,
    placement = "bottom-end",
    offset = 6,
    strategy = "fixed",
    actions,
    onClick,
    ...rest
  },
  ref
) {
  const button = (
    <Button
      ref={ref}
      aria-label={isExtended ? undefined : label}
      size="xl"
      colorPalette="primary"
      rounded="full"
      shadow="lg"
      zIndex="sticky"
      px={isExtended ? undefined : 0}
      {...getInset(placement, offset)}
      {...rest}
      position={strategy}
      onClick={actions ? undefined : onClick}
    >
      {icon}
      {isExtended && label}
    </Button>
  );

  if (!actions) return button;

  const menuSide = placement.startsWith("top") ? "bottom" : "top";
  return (
    <UIMenu
      trigger={button}
      placement={placement.endsWith("end") ? `${menuSide}-end` : `${menuSide}-start`}
      items={actions}
      onSelect={(value) => actions.find((action) => action.value === value)?.onClick?.()}
    />
  );
});

export default UIFloatingButton;
