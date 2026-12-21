import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Box } from "@chakra-ui/react";

import BaseTooltip, { type BaseTooltipPlacement } from "@/components/shared/atoms/BaseTooltip";

import { useAccess, type AccessResult, type UseAccessOptions } from "./useAccess";

export interface BasePermissionGateProps extends UseAccessOptions {
  /**
   * Isi yang dilindungi. Bisa juga fungsi `(access) => ReactNode` untuk mengatur sendiri tampilan
   * saat diizinkan dan ditolak; `mode` dan `fallback` diabaikan.
   */
  children: ReactNode | ((access: AccessResult) => ReactNode);
  /**
   * Perilaku saat ditolak. `"hide"`: tampilkan `fallback`. `"disable"`: isi tetap tampil tapi nonaktif,
   * dengan tooltip alasan. Default: `"hide"`.
   */
  mode?: "hide" | "disable";
  /** Isi pengganti saat ditolak pada mode `"hide"`. Default: tidak menampilkan apa pun. */
  fallback?: ReactNode;
  /** Alasan di tooltip pada mode `"disable"`. Default: dibuat dari aturan, mis. "Hanya untuk Admin ke atas". */
  deniedReason?: ReactNode;
  /** Posisi tooltip alasan. Default: `"top"`. */
  tooltipPlacement?: BaseTooltipPlacement;
}

/** Elemen HTML yang mengenal atribut `disabled`. */
const DISABLEABLE_TAGS = new Set(["button", "input", "select", "textarea", "fieldset", "optgroup", "option"]);

/**
 * Atom penjaga hak akses: menampilkan, menyembunyikan, atau menonaktifkan isi sesuai role user yang login.
 * Hanya mengatur tampilan; backend tetap wajib memeriksa hak akses di setiap endpoint.
 */
const BasePermissionGate = ({
  children,
  mode = "hide",
  fallback = null,
  deniedReason,
  tooltipPlacement = "top",
  ...options
}: BasePermissionGateProps) => {
  const access = useAccess(options);

  if (typeof children === "function") return <>{children(access)}</>;
  if (access.allowed) return <>{children}</>;
  if (mode === "hide") return <>{fallback}</>;

  // Fieldset menonaktifkan semua kontrol form native di dalamnya, termasuk yang ada di dalam div pembungkus.
  // Komponen (mis. BaseButton) dan elemen form juga diberi prop `disabled` agar tampilannya ikut nonaktif.
  const isSingleElement = isValidElement(children);
  const acceptsDisabled =
    isSingleElement && (typeof children.type !== "string" || DISABLEABLE_TAGS.has(children.type));
  const disabledContent = (
    <fieldset disabled style={{ display: "contents" }}>
      {acceptsDisabled ? cloneElement(children as ReactElement<{ disabled?: boolean }>, { disabled: true }) : children}
    </fieldset>
  );

  return (
    <BaseTooltip content={deniedReason ?? access.reason} placement={tooltipPlacement}>
      <Box
        as={isSingleElement ? "span" : "div"}
        display={isSingleElement ? "inline-flex" : "block"}
        // Elemen nonaktif tidak memicu event mouse, jadi pembungkus yang menerima hover dan fokus untuk tooltip.
        tabIndex={0}
        aria-disabled="true"
        data-access="denied"
        cursor="not-allowed"
        css={{ "& *": { pointerEvents: "none" } }}
      >
        {disabledContent}
      </Box>
    </BaseTooltip>
  );
};

export default BasePermissionGate;
