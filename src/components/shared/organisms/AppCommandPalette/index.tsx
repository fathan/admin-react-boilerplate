import { KeyboardEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { Dialog, Input, Portal } from "@chakra-ui/react";

import BaseKbd from "@/components/shared/atoms/BaseKbd";

export interface AppCommand {
  id: string;
  label: string;
  /** Kelompok untuk heading, mis. "Navigasi" atau "Aksi". */
  group?: string;
  icon?: ReactNode;
  /** Pintasan keyboard yang ditampilkan, mis. `"Ctrl+S"`. */
  shortcut?: string;
  /** Kata kunci tambahan untuk pencarian. */
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

export interface AppCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: AppCommand[];
  placeholder?: string;
  emptyText?: string;
  /** Buka/tutup palette dengan Ctrl+K (atau Cmd+K di macOS). Default: `true`. */
  enableShortcut?: boolean;
}

/**
 * Organism: palet perintah (Ctrl+K) untuk mencari menu dan aksi dengan cepat.
 * Navigasi dengan panah atas/bawah, jalankan dengan Enter, tutup dengan Escape.
 */
const AppCommandPalette = ({
  open,
  onOpenChange,
  commands,
  placeholder = "Ketik perintah atau cari...",
  emptyText = "Tidak ada hasil",
  enableShortcut = true,
}: AppCommandPaletteProps) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset pencarian setiap kali palette dibuka.
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  // Shortcut global Ctrl+K / Cmd+K.
  useEffect(() => {
    if (!enableShortcut) return;

    const handler = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enableShortcut, open, onOpenChange]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return commands;

    return commands.filter((command) => {
      const haystack = [command.label, command.group ?? "", ...(command.keywords ?? [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [commands, query]);

  const enabledIndexes = filtered
    .map((command, index) => (command.disabled ? -1 : index))
    .filter((index) => index >= 0);

  const safeActive = enabledIndexes.includes(activeIndex) ? activeIndex : enabledIndexes[0] ?? -1;

  const runCommand = (command: AppCommand) => {
    if (command.disabled) return;
    onOpenChange(false);
    command.onSelect();
  };

  const moveActive = (direction: 1 | -1) => {
    if (enabledIndexes.length === 0) return;
    const current = enabledIndexes.indexOf(safeActive);
    const nextPos = (current + direction + enabledIndexes.length) % enabledIndexes.length;
    const nextIndex = enabledIndexes[nextPos] ?? 0;
    setActiveIndex(nextIndex);
    document.getElementById(`command-${filtered[nextIndex]?.id}`)?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const command = filtered[safeActive];
      if (command) runCommand(command);
    }
  };

  let lastGroup: string | undefined;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => onOpenChange(details.open)}
      placement="top"
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop className="bg-black/40" />
        <Dialog.Positioner>
          <Dialog.Content className="rounded-xl overflow-hidden" aria-label="Command palette">
            <div className="border-b border-gray-200 p-3 dark:border-white/10">
              <Input
                autoFocus
                placeholder={placeholder}
                value={query}
                variant="flushed"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-list"
                aria-activedescendant={safeActive >= 0 ? `command-${filtered[safeActive]?.id}` : undefined}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div id="command-palette-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">{emptyText}</p>
              )}

              {filtered.map((command, index) => {
                const showGroup = command.group && command.group !== lastGroup;
                lastGroup = command.group;
                const isActive = index === safeActive;

                return (
                  <div key={command.id}>
                    {showGroup && (
                      <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {command.group}
                      </p>
                    )}
                    {/* Fokus tetap di input; opsi dipilih lewat aria-activedescendant dan tombol panah */}
                    {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus */}
                    <div
                      id={`command-${command.id}`}
                      role="option"
                      aria-selected={isActive}
                      aria-disabled={command.disabled || undefined}
                      onMouseEnter={() => !command.disabled && setActiveIndex(index)}
                      onClick={() => runCommand(command)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm cursor-pointer ${
                        isActive
                          ? "bg-primary-50 text-primary-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-300"
                          : "text-gray-700 dark:text-gray-300"
                      } ${command.disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {command.icon && <span className="inline-flex shrink-0">{command.icon}</span>}
                      <span className="flex-1 truncate">{command.label}</span>
                      {command.shortcut && <BaseKbd keys={command.shortcut} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default AppCommandPalette;
