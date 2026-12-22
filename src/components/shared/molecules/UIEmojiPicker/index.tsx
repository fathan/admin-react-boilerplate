import { useState, type ReactNode } from "react";
import { Popover, Portal } from "@chakra-ui/react";

import { COMMON_EMOJIS } from "./emojis";

export interface UIEmojiPickerProps {
  /** Tombol pembuka. Harus menerima ref. */
  trigger: ReactNode;
  onSelect: (emoji: string) => void;
  /** Default: `COMMON_EMOJIS`. */
  emojis?: string[];
  /** Default: `8`. */
  columns?: number;
  placement?: "top" | "bottom" | "top-start" | "top-end";
}

/** Molecule: pilihan emoji yang tertutup sendiri setelah dipilih. */
const UIEmojiPicker = ({
  trigger,
  onSelect,
  emojis = COMMON_EMOJIS,
  columns = 8,
  placement = "top",
}: UIEmojiPickerProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(details) => setIsOpen(details.open)}
      positioning={{ placement }}
      lazyMount
      unmountOnExit
    >
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content width="auto" p={2} aria-label="Pilih emoji">
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={`Emoji ${emoji}`}
                  onClick={() => {
                    setIsOpen(false);
                    onSelect(emoji);
                  }}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-xl hover:bg-gray-100 dark:hover:bg-white/10"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

export default UIEmojiPicker;
