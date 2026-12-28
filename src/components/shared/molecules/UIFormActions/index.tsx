import { Button, ButtonProps, Stack, StackProps } from "@chakra-ui/react";
import { ReactNode } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UIFormActionsAlign = "left" | "center" | "right" | "between";

export interface UIFormActionButton {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: ButtonProps["variant"];
  /** Warna tombol (Chakra v3). Default: "primary" */
  colorPalette?: ButtonProps["colorPalette"];
  /** @deprecated Gunakan `colorPalette`. Tetap didukung agar kode lama tidak rusak. */
  colorScheme?: ButtonProps["colorPalette"];
  isLoading?: boolean;
  isDisabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loadingText?: string;
}

export interface UIFormActionsProps {
  /** Tombol-tombol aksi. Index 0 = kiri/pertama */
  actions: UIFormActionButton[];
  /** Alignment horizontal seluruh group tombol */
  align?: UIFormActionsAlign;
  /**
   * Tombol menempel di tepi bawah layar selama form-nya masih terlihat. Latarnya mengikuti kartu.
   * Tidak berfungsi jika ada induk dengan `overflow` selain `visible`. Default: `false`.
   */
  isSticky?: boolean;
  /** Tambahan className Tailwind untuk wrapper */
  className?: string;
  /** Tambahan props Chakra Stack untuk wrapper */
  stackProps?: StackProps;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const alignMap: Record<UIFormActionsAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
  between: "justify-between",
};

// ─── Component ────────────────────────────────────────────────────────────────

const UIFormActions = ({
  actions,
  align = "right",
  isSticky = false,
  className = "",
  stackProps,
}: UIFormActionsProps) => {
  if (!actions || actions.length === 0) return null;

  return (
    <Stack
      direction="row"
      className={`w-full ${alignMap[align]} pt-4 border-t border-gray-100 dark:border-white/10 ${
        isSticky ? "sticky bottom-0 z-10 bg-white pb-4 dark:bg-dark-surface" : ""
      } ${className}`}
      {...stackProps}
    >
      {actions.map((action, idx) => (
        <Button
          key={idx}
          type={action.type ?? "button"}
          variant={action.variant ?? "solid"}
          colorPalette={action.colorPalette ?? action.colorScheme ?? "primary"}
          loading={action.isLoading}
          disabled={action.isDisabled}
          loadingText={action.loadingText}
          onClick={action.onClick}
          className="min-w-[100px]"
        >
          {action.leftIcon}
          {action.label}
          {action.rightIcon}
        </Button>
      ))}
    </Stack>
  );
};

export default UIFormActions;