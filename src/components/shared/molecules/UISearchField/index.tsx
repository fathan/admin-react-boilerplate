import { ChangeEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Input } from "@chakra-ui/react";
import { Search, X } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

export interface UISearchFieldProps {
  /** Nilai terkontrol. */
  value?: string;
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string;
  /** Dipanggil setelah pengguna berhenti mengetik selama `debounceMs`, dan saat dibersihkan. */
  onSearch: (value: string) => void;
  /** Jeda (ms) sebelum `onSearch` dipanggil. Default: `300`. */
  debounceMs?: number;
  placeholder?: string;
  disabled?: boolean;
  width?: string | number;
  /** Dipanggil saat pengguna menekan tombol hapus atau Escape. */
  onClear?: () => void;
}

/**
 * Molecule: kolom pencarian dengan debounce, ikon, dan tombol hapus.
 * Cocok untuk toolbar tabel maupun header halaman.
 * Escape juga menghapus isi pencarian.
 */
const UISearchField = ({
  value,
  defaultValue = "",
  onSearch,
  debounceMs = 300,
  placeholder = "Cari...",
  disabled = false,
  width = "full",
  onClear,
}: UISearchFieldProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const draft = value ?? internal;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Simpan callback terbaru supaya timer tidak memakai closure lama.
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const scheduleSearch = (next: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearchRef.current(next), debounceMs);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    if (value === undefined) setInternal(next);
    scheduleSearch(next);
  };

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    if (value === undefined) setInternal("");
    onSearchRef.current("");
    onClear?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && draft) {
      event.preventDefault();
      clear();
    }
  };

  return (
    <div className="relative" style={{ width: typeof width === "number" ? width : undefined }}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
      />
      <Input
        type="text"
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        width={typeof width === "string" ? width : "full"}
        paddingInlineStart="9"
        paddingInlineEnd={draft ? "9" : undefined}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label={placeholder}
      />
      {draft && !disabled && (
        <BaseIconButton
          ariaLabel="Hapus pencarian"
          icon={<X className="w-4 h-4" />}
          variant="ghost"
          size="xs"
          position="absolute"
          insetEnd="1"
          top="50%"
          transform="translateY(-50%)"
          onClick={clear}
        />
      )}
    </div>
  );
};

export default UISearchField;
