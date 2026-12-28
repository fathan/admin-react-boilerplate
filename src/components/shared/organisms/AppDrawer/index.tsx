import { Drawer, Portal } from "@chakra-ui/react";
import { ReactNode } from "react";

import BaseCloseButton from "@/components/shared/atoms/BaseCloseButton";

export interface AppDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  /** Keterangan singkat di bawah judul. */
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Garis pemisah di bawah judul dan di atas footer. */
  divided?: boolean;
  /** `clear` membiarkan halaman di belakang tetap terlihat jelas, mis. untuk pratinjau. Default: `"blur"`. */
  backdrop?: "blur" | "clear";
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "full";
  placement?: "top" | "bottom" | "start" | "end";
  showCloseButton?: boolean;
  closeOnInteractOutside?: boolean;
  className?: string;
}

const LINE = "border-gray-200 dark:border-white/10";
const DIVIDER = `border-b ${LINE}`;

export const AppDrawer = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  divided = false,
  backdrop = "blur",
  size = "md",
  placement = "end",
  showCloseButton = true,
  closeOnInteractOutside = true,
  className = "",
}: AppDrawerProps) => {
  return (
    <Drawer.Root
      open={open}
      size={size}
      placement={placement}
      onOpenChange={(e) => onOpenChange(e.open)}
      closeOnInteractOutside={closeOnInteractOutside}
    >
      <Portal>
        <Drawer.Backdrop className={backdrop === "clear" ? "bg-transparent" : "bg-black/40 backdrop-blur-sm"} />

        <Drawer.Positioner>
          <Drawer.Content className={`rounded-xl shadow-xl ${backdrop === "clear" ? `border ${LINE}` : ""} ${className}`}>
            {showCloseButton && (
              <Drawer.CloseTrigger asChild>
                <BaseCloseButton variant="ghost" size="sm" />
              </Drawer.CloseTrigger>
            )}

            {title && (
              <Drawer.Header className={`flex-col items-stretch gap-0.5 ${divided ? DIVIDER : ""}`}>
                <Drawer.Title className="text-lg font-semibold">
                  {title}
                </Drawer.Title>
                {description && <Drawer.Description className="text-xs">{description}</Drawer.Description>}
              </Drawer.Header>
            )}

            <Drawer.Body className={divided ? "py-5" : "py-4"}>
              {children}
            </Drawer.Body>

            {footer && (
              <Drawer.Footer className={`gap-2 ${divided ? `border-t pt-4 ${LINE}` : ""}`}>
                {footer}
              </Drawer.Footer>
            )}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
};