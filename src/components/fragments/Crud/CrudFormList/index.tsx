import { useRef, type ReactNode } from "react";
import { Plus, Trash } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

interface CrudFormListProps {
  title: string;
  /** Nama satu baris, mis. `"Contact"`. Dipakai di judul baris dan tombolnya. */
  itemLabel: string;
  /** `fields` dari `useFieldArray`. */
  rows: { id: string }[];
  /** Baris terakhir tidak bisa dihapus, karena minimal harus ada satu. */
  isRequired?: boolean;
  /** Pesan untuk daftarnya, mis. saat masih kosong. Pesan per isian tampil di isiannya. */
  error?: string;
  onAdd: () => void;
  onRemove: (index: number) => void;
  /** Isian untuk satu baris. */
  children: (index: number) => ReactNode;
}

/** Bagian form berupa daftar: barisnya bisa ditambah dan dihapus. Dipakai bersama `useFieldArray`. */
const CrudFormList = ({
  title,
  itemLabel,
  rows,
  isRequired = false,
  error,
  onAdd,
  onRemove,
  children,
}: CrudFormListProps) => {
  const footerRef = useRef<HTMLDivElement>(null);
  const name = itemLabel.toLowerCase();

  const remove = (index: number) => {
    onRemove(index);
    // Tombol yang baru ditekan ikut hilang, jadi fokusnya dipindahkan supaya tidak kembali ke awal halaman
    footerRef.current?.querySelector("button")?.focus();
  };

  return (
    <fieldset className="m-0 min-w-0 border-0 border-t border-solid border-gray-200 p-0 pt-6 first:border-t-0 first:pt-0 dark:border-white/10">
      <legend className="float-left mb-4 w-full p-0 text-lg font-semibold">{title}</legend>

      <div className="clear-both space-y-4">
        {rows.length === 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-400">No {title.toLowerCase()} yet.</p>
        )}

        {rows.map((row, index) => (
          <fieldset
            key={row.id}
            className="relative m-0 min-w-0 rounded-lg border border-solid border-gray-200 px-4 pb-0 pt-4 dark:border-white/10"
          >
            <legend className="float-left mb-3 w-full p-0 pr-10 text-sm font-medium">
              {itemLabel} {index + 1}
            </legend>
            <div className="clear-both">{children(index)}</div>
            {/* Setelah isiannya, supaya urutan Tab tidak melewati tombol hapus lebih dulu */}
            <div className="absolute right-2 top-2">
              <BaseIconButton
                ariaLabel={`Remove ${name} ${index + 1}`}
                icon={<Trash />}
                size="xs"
                variant="ghost"
                colorPalette="red"
                isDisabled={isRequired && rows.length === 1}
                onClick={() => remove(index)}
              />
            </div>
          </fieldset>
        ))}

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div ref={footerRef} className="pb-4">
          <BaseButton size="sm" variant="outline" leftIcon={<Plus />} onClick={onAdd}>
            Add {name}
          </BaseButton>
        </div>
      </div>
    </fieldset>
  );
};

export default CrudFormList;
