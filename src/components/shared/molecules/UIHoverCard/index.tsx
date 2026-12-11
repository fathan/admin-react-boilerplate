import { HoverCard, Portal } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface UIHoverCardProps {
  /** Elemen yang memicu kartu saat di-hover. Harus menerima ref. */
  trigger: ReactNode;
  /** Isi kartu, mis. info singkat user. */
  children: ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  /** Delay (ms) sebelum kartu muncul. Default: `300`. */
  openDelay?: number;
  /** Delay (ms) sebelum kartu hilang. Default: `200`. */
  closeDelay?: number;
  width?: string;
}

/**
 * Molecule: preview kaya informasi yang muncul saat trigger di-hover,
 * misalnya ringkasan profil user di atas namanya.
 */
const UIHoverCard = ({
  trigger,
  children,
  placement = "bottom",
  openDelay = 300,
  closeDelay = 200,
  width = "72",
}: UIHoverCardProps) => {
  return (
    <HoverCard.Root
      positioning={{ placement }}
      openDelay={openDelay}
      closeDelay={closeDelay}
      lazyMount
      unmountOnExit
    >
      <HoverCard.Trigger asChild>{trigger}</HoverCard.Trigger>
      <Portal>
        <HoverCard.Positioner>
          <HoverCard.Content width={width} p={4}>
            <HoverCard.Arrow>
              <HoverCard.ArrowTip />
            </HoverCard.Arrow>
            {children}
          </HoverCard.Content>
        </HoverCard.Positioner>
      </Portal>
    </HoverCard.Root>
  );
};

export default UIHoverCard;
