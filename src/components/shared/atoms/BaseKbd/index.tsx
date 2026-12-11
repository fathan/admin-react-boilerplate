import { Fragment } from "react";
import { HStack, Kbd } from "@chakra-ui/react";

export interface BaseKbdProps {
  /**
   * Kombinasi tombol. Pisahkan tiap tombol dengan "+", mis. `"Ctrl+B"` atau `"Ctrl+Shift+Z"`.
   * Untuk tombol bernama "+", tulis `"Plus"`.
   */
  keys: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Atom penanda shortcut keyboard, mis. `Ctrl + B`.
 * Cocok dipakai di dalam tooltip, menu, atau command palette.
 */
const BaseKbd = ({ keys, size = "sm" }: BaseKbdProps) => {
  const parts = keys
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <HStack as="span" gap={1} display="inline-flex" verticalAlign="middle">
      {parts.map((part, index) => (
        <Fragment key={`${part}-${index}`}>
          {index > 0 && <span aria-hidden="true">+</span>}
          <Kbd size={size}>{part === "Plus" ? "+" : part}</Kbd>
        </Fragment>
      ))}
    </HStack>
  );
};

export default BaseKbd;
