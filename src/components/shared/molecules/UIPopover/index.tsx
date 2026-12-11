import { Popover, Portal } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface UIPopoverProps {
  /** The element that opens the popover. Rendered with asChild. */
  trigger: ReactNode;
  title?: ReactNode;
  children: ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  width?: string;
}

/**
 * Molecule: floating panel anchored to a trigger, with optional title and close button.
 */
const UIPopover = ({ trigger, title, children, placement = "bottom", width = "72" }: UIPopoverProps) => {
  return (
    <Popover.Root positioning={{ placement }}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content width={width}>
            <Popover.Arrow>
              <Popover.ArrowTip />
            </Popover.Arrow>
            {title && (
              <Popover.Header>
                <Popover.Title fontWeight="semibold">{title}</Popover.Title>
              </Popover.Header>
            )}
            <Popover.Body>{children}</Popover.Body>
            <Popover.CloseTrigger />
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

export default UIPopover;
