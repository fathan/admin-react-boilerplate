import { ChevronDown, ChevronUp, X } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

type ChatSearchProps = {
  query: string;
  onQueryChange: (query: string) => void;
  /** Posisi hasil yang sedang dilihat, mulai dari 0. */
  index: number;
  total: number;
  onMove: (step: 1 | -1) => void;
  onClose: () => void;
};

/** Pencarian di dalam percakapan. Enter pindah ke hasil sebelumnya yang lebih lama. */
export const ChatSearch = ({ query, onQueryChange, index, total, onMove, onClose }: ChatSearchProps) => (
  <div role="search" className="flex items-center gap-1 border-b border-gray-200 px-3 py-2 dark:border-white/10">
    <input
      type="search"
      aria-label="Cari pesan"
      placeholder="Cari pesan"
      // Pengguna baru saja menekan tombol cari
      autoFocus
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onMove(event.shiftKey ? 1 : -1);
        }
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      className="h-9 min-w-0 flex-1 rounded-md border border-gray-200 bg-transparent px-3 text-sm dark:border-white/15"
    />
    <span role="status" className="min-w-14 text-center text-xs tabular-nums text-gray-600 dark:text-gray-400">
      {query.trim() && (total ? `${index + 1} / ${total}` : "Tidak ada")}
    </span>
    <BaseIconButton
      ariaLabel="Hasil sebelumnya"
      size="sm"
      variant="ghost"
      icon={<ChevronUp />}
      isDisabled={!total}
      onClick={() => onMove(-1)}
    />
    <BaseIconButton
      ariaLabel="Hasil berikutnya"
      size="sm"
      variant="ghost"
      icon={<ChevronDown />}
      isDisabled={!total}
      onClick={() => onMove(1)}
    />
    <BaseIconButton ariaLabel="Tutup pencarian" size="sm" variant="ghost" icon={<X />} onClick={onClose} />
  </div>
);
