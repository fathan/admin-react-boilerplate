import { Checkbox, NativeSelect } from "@chakra-ui/react";
import { ArrowDown, ArrowUp, Plus, Trash } from "lucide-react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { TYPE_GROUP_COLORS } from "../../typeColors";
import { FIELD_TYPES, getFieldWidth, toSlug, type BuilderField } from "../command";

/** Yang dimulai di sebuah field. */
const STARTS = [
  { value: "", label: "Lanjutan field di atasnya" },
  { value: "section", label: "Bagian baru, dengan judul" },
  { value: "list", label: "Daftar baru, barisnya bisa ditambah dan dihapus" },
];
const WIDTH_LABELS = { single: "Satu kolom", wide: "Dua kolom", full: "Selebar form" };

const TYPE_GROUPS = [...new Set(Object.values(FIELD_TYPES).map(({ group }) => group))];

interface FieldRowProps {
  field: BuilderField;
  /** Urutannya, dimulai dari 0. Yang pertama menjadi judul data. */
  index: number;
  error?: string;
  /** `id` elemen `<datalist>` berisi nama modul. */
  moduleListId: string;
  /** Jumlah kolom form. */
  columns: number;
  isLast: boolean;
  /** Field untuk modul yang sudah ada, jadi yang pertama bukan judul data. */
  isAddition?: boolean;
  onChange: (changes: Partial<BuilderField>) => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
  /** Sisipkan field baru tepat di bawah field ini. */
  onInsert: () => void;
}

/** Satu field: nama, tipe, isian tambahan sesuai tipenya, dan aturannya. */
export const FieldRow = ({
  field,
  index,
  error,
  moduleListId,
  columns,
  isLast,
  isAddition = false,
  onChange,
  onMove,
  onRemove,
  onInsert,
}: FieldRowProps) => {
  const { takes, group, about, canBeUnique, hasNoRules } = FIELD_TYPES[field.type]!;
  const isTitle = index === 0 && !isAddition;
  const label = `Field ${index + 1}`;
  const name = `field-${field.id}`;
  const start = field.list !== null ? "list" : field.section !== null ? "section" : "";

  return (
    <li className="group relative">
      <fieldset className="min-w-0 rounded-lg border border-gray-200 p-4 dark:border-white/10">
        <legend className="sr-only">{label}</legend>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{label}</span>
            <BaseBadge colorPalette={TYPE_GROUP_COLORS[group]}>{group}</BaseBadge>
            <span className="text-gray-600 dark:text-gray-400">{isTitle ? "judul data, selalu text" : about}</span>
          </span>
          <span className="flex shrink-0">
            {/* Field pertama tetap di tempatnya, karena harus text dan wajib diisi */}
            <BaseIconButton
              ariaLabel={`Naikkan ${label}`}
              icon={<ArrowUp />}
              size="xs"
              variant="ghost"
              isDisabled={index < (isAddition ? 1 : 2)}
              onClick={() => onMove(-1)}
            />
            <BaseIconButton
              ariaLabel={`Turunkan ${label}`}
              icon={<ArrowDown />}
              size="xs"
              variant="ghost"
              isDisabled={isTitle || isLast}
              onClick={() => onMove(1)}
            />
            <BaseIconButton
              ariaLabel={`Hapus ${label}`}
              icon={<Trash />}
              size="xs"
              variant="ghost"
              colorPalette="red"
              // Yang tersisa sendirian boleh dihapus: modulnya kembali memakai field bawaan
              isDisabled={isTitle && !isLast}
              onClick={onRemove}
            />
          </span>
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <UIFormField label="Posisi di form" className="sm:col-span-2">
            <NativeSelect.Root>
              <NativeSelect.Field
                value={start}
                onChange={({ target: { value } }) =>
                  onChange({
                    section: value === "section" ? field.list ?? "" : null,
                    list: value === "list" ? field.section ?? "" : null,
                  })
                }
              >
                {/* Field pertama menjadi judul data, jadi tidak bisa di dalam daftar */}
                {STARTS.filter(({ value }) => !isTitle || value !== "list").map(({ value, label: text }) => (
                  <option key={value} value={value}>
                    {value || index > 0 ? text : isAddition ? "Mengikuti letak yang dipilih di atas" : "Paling atas, tanpa judul sendiri"}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </UIFormField>
          {start && (
            <UIFormField
              label={start === "list" ? "Nama daftar" : "Judul bagian"}
              isRequired
              helperText={
                start === "list"
                  ? "Bentuk jamak, bahasa Inggris. Field ini dan di bawahnya menjadi isi setiap baris."
                  : "Berlaku untuk field ini dan field di bawahnya."
              }
              className="sm:col-span-2"
            >
              <BaseTextInput
                name={`${name}-${start}`}
                autoComplete="off"
                placeholder={start === "list" ? "Order items" : "Contact info"}
                value={field[start] ?? ""}
                onChange={(event) => onChange({ [start]: event.target.value })}
              />
            </UIFormField>
          )}
          <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
            <Checkbox.Root
              size="sm"
              checked={field.tab !== null}
              onCheckedChange={({ checked }) => onChange({ tab: checked ? "" : null })}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Mulai tab baru dari sini</Checkbox.Label>
            </Checkbox.Root>
            {start === "list" && (
              <Checkbox.Root
                size="sm"
                checked={field.isListOptional}
                onCheckedChange={({ checked }) => onChange({ isListOptional: !!checked })}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>Daftar boleh tanpa baris</Checkbox.Label>
              </Checkbox.Root>
            )}
          </div>
          {field.tab !== null && (
            <UIFormField
              label="Nama tab"
              isRequired
              helperText="Satu tab boleh berisi beberapa bagian dan daftar."
              className="sm:col-span-2"
            >
              <BaseTextInput
                name={`${name}-tab`}
                autoComplete="off"
                placeholder="Contact"
                value={field.tab}
                onChange={(event) => onChange({ tab: event.target.value })}
              />
            </UIFormField>
          )}
          <UIFormField label="Nama field" isRequired>
            <BaseTextInput
              name={`${name}-name`}
              autoComplete="off"
              placeholder={takes === "relation" ? "category_id" : isTitle ? "title" : "published_at"}
              value={field.name}
              onChange={(event) => onChange({ name: toSlug(event.target.value, "_") })}
            />
          </UIFormField>

          <UIFormField label="Tipe">
            <NativeSelect.Root disabled={isTitle}>
              <NativeSelect.Field value={field.type} onChange={(event) => onChange({ type: event.target.value })}>
                {TYPE_GROUPS.map((typeGroup) => (
                  <optgroup key={typeGroup} label={typeGroup}>
                    {Object.entries(FIELD_TYPES)
                      .filter(([, info]) => info.group === typeGroup)
                      .map(([type, info]) => (
                        <option key={type} value={type}>
                          {`${type} (${info.about})`}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </UIFormField>

          {takes === "options" && (
            <UIFormField label="Pilihan" isRequired helperText="Pisahkan dengan koma." className="sm:col-span-2">
              <BaseTextInput
                name={`${name}-options`}
                autoComplete="off"
                placeholder="draft, active, done"
                value={field.options}
                onChange={(event) => onChange({ options: event.target.value })}
              />
            </UIFormField>
          )}

          {takes === "relation" && (
            <>
              <UIFormField label="Modul tujuan" isRequired helperText="Harus sudah dibuat dengan make:module.">
                <BaseTextInput
                  name={`${name}-module`}
                  autoComplete="off"
                  placeholder="categories"
                  list={moduleListId}
                  value={field.module}
                  onChange={(event) => onChange({ module: toSlug(event.target.value) })}
                />
              </UIFormField>
              <UIFormField label="Field yang ditampilkan" helperText="Kosongkan jika memakai name.">
                <BaseTextInput
                  name={`${name}-label`}
                  autoComplete="off"
                  placeholder="name"
                  value={field.labelKey}
                  onChange={(event) => onChange({ labelKey: toSlug(event.target.value, "_") })}
                />
              </UIFormField>
            </>
          )}

          {columns > 1 && (
            <UIFormField label="Lebar di form">
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={field.width}
                  onChange={(event) => onChange({ width: event.target.value as BuilderField["width"] })}
                >
                  <option value="">{`Otomatis (${WIDTH_LABELS[getFieldWidth({ type: field.type })].toLowerCase()})`}</option>
                  <option value="single">{WIDTH_LABELS.single}</option>
                  {(columns > 2 || field.width === "wide") && <option value="wide">{WIDTH_LABELS.wide}</option>}
                  <option value="full">{WIDTH_LABELS.full}</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </UIFormField>
          )}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {!hasNoRules && !isTitle && (
            <Checkbox.Root checked={field.isOptional} onCheckedChange={({ checked }) => onChange({ isOptional: !!checked })}>
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Boleh kosong</Checkbox.Label>
            </Checkbox.Root>
          )}
          {canBeUnique && (
            <Checkbox.Root checked={field.isUnique} onCheckedChange={({ checked }) => onChange({ isUnique: !!checked })}>
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Tidak boleh kembar</Checkbox.Label>
            </Checkbox.Root>
          )}
          {hasNoRules && <span className="text-gray-600 dark:text-gray-400">Selalu terisi, jadi tidak memakai aturan.</span>}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </fieldset>

      {/* Setelah field terakhir sudah ada tombol yang selalu terlihat */}
      {!isLast && (
        <div className="absolute inset-x-0 top-full z-[1] flex h-6 items-center justify-center">
          <BaseButton
            size="2xs"
            aria-label={`Sisipkan field setelah ${label}`}
            leftIcon={<Plus />}
            // Layar sentuh tidak punya hover, jadi di sana selalu terlihat
            className="opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            onClick={onInsert}
          >
            Sisipkan field
          </BaseButton>
        </div>
      )}
    </li>
  );
};
