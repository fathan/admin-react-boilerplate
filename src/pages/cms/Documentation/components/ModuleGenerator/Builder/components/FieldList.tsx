import { useEffect, useRef } from "react";
import { Plus } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { createField, type BuilderField } from "../command";
import { FieldRow } from "./FieldRow";

interface FieldListProps {
  fields: BuilderField[];
  /** Pesan salah per `id` field. */
  errors: Record<number, string>;
  /** Masalah antar field, mis. nama yang kembar. */
  generalError?: string;
  /** Jumlah kolom form. */
  columns: number;
  /** `id` elemen `<datalist>` berisi nama modul. */
  moduleListId: string;
  /** Field untuk modul yang sudah ada, jadi yang pertama bukan judul data. */
  isAddition?: boolean;
  onChange: (change: (fields: BuilderField[]) => BuilderField[]) => void;
}

/** Daftar field yang bisa ditambah, disisipkan, dipindah, dan dihapus. */
export const FieldList = ({ fields, errors, generalError, columns, moduleListId, isAddition, onChange }: FieldListProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  /** Field yang baru ditambahkan lewat tombol, supaya namanya bisa langsung diketik. */
  const newId = useRef<number>();

  useEffect(() => {
    if (newId.current === undefined) return;
    const input = rootRef.current?.querySelector<HTMLInputElement>(`[name="field-${newId.current}-name"]`);
    input?.focus({ preventScroll: true });
    // Ke tengah layar, karena tepi bawahnya bisa tertutup panel perintah. jsdom tidak punya fungsi ini.
    input?.scrollIntoView?.({ block: "center" });
    newId.current = undefined;
  }, [fields]);

  const insert = (index: number) => {
    const field = createField();
    newId.current = field.id;
    onChange((current) => [...current.slice(0, index), field, ...current.slice(index)]);
  };

  const move = (index: number, step: -1 | 1) =>
    onChange((current) => {
      const next = [...current];
      const [field] = next.splice(index, 1);
      if (field) next.splice(index + step, 0, field);
      return next;
    });

  return (
    <div ref={rootRef}>
      {fields.length > 0 && (
        <ul className="my-4 space-y-6">
          {fields.map((field, index) => (
            <FieldRow
              key={field.id}
              field={field}
              index={index}
              error={errors[field.id]}
              moduleListId={moduleListId}
              columns={columns}
              isLast={index === fields.length - 1}
              isAddition={isAddition}
              onChange={(changes) =>
                onChange((current) => current.map((other) => (other.id === field.id ? { ...other, ...changes } : other)))
              }
              onMove={(step) => move(index, step)}
              onRemove={() => onChange((current) => current.filter(({ id }) => id !== field.id))}
              onInsert={() => insert(index + 1)}
            />
          ))}
        </ul>
      )}
      {generalError && (
        <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">
          {generalError}
        </p>
      )}
      <BaseButton
        variant="outline"
        className={fields.length ? "" : "mt-4"}
        leftIcon={<Plus />}
        onClick={() => insert(fields.length)}
      >
        Tambah field
      </BaseButton>
    </div>
  );
};
