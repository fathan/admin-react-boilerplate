import { Checkbox, NativeSelect } from "@chakra-ui/react";
import { ArrowDown, ArrowUp, Trash } from "lucide-react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { TYPE_GROUP_COLORS } from "../../typeColors";
import { FIELD_TYPES, getFieldWidth, toSlug, type BuilderField } from "../command";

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
  onChange: (changes: Partial<BuilderField>) => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
}

/** Satu field: nama, tipe, isian tambahan sesuai tipenya, dan aturannya. */
export const FieldRow = ({ field, index, error, moduleListId, columns, isLast, onChange, onMove, onRemove }: FieldRowProps) => {
  const { takes, group, about, canBeUnique, hasNoRules } = FIELD_TYPES[field.type]!;
  const isTitle = index === 0;
  const label = `Field ${index + 1}`;
  const name = `field-${field.id}`;

  return (
    <li>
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
              isDisabled={index < 2}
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

        <div className="mb-4">
          <Checkbox.Root
            size="sm"
            checked={field.section !== null}
            onCheckedChange={({ checked }) => onChange({ section: checked ? "" : null })}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Mulai bagian baru dari sini</Checkbox.Label>
          </Checkbox.Root>
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          {field.section !== null && (
            <UIFormField
              label="Judul bagian"
              isRequired
              helperText="Berlaku untuk field ini dan field di bawahnya."
              className="sm:col-span-2"
            >
              <BaseTextInput
                name={`${name}-section`}
                autoComplete="off"
                placeholder="Contact info"
                value={field.section}
                onChange={(event) => onChange({ section: event.target.value })}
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
    </li>
  );
};
