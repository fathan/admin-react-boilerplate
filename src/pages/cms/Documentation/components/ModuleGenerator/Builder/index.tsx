import { useId, useState } from "react";
import { Checkbox, NativeSelect } from "@chakra-ui/react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { PERMISSION_MODULES } from "@/config/permissions";
import { COMMANDS } from "../examples";
import {
  buildCommand,
  createField,
  DEFAULT_FIELDS,
  EMPTY_STATE,
  FORM_COLUMNS,
  getErrors,
  getResult,
  hasErrors,
  hasSections,
  parseCommand,
  toSlug,
  type BuilderField,
  type BuilderState,
} from "./command";
import { FieldRow } from "./components/FieldRow";
import { LayoutPreview } from "./components/LayoutPreview";

const EXAMPLES = [
  { label: "Artikel", command: COMMANDS.articles },
  { label: "Karyawan", command: COMMANDS.employees },
  { label: "Galeri", command: COMMANDS.advanced },
  { label: "Form bertab", command: COMMANDS.tabs },
];

const isPristine = ({ name, fields }: BuilderState) => !name && !fields.length;

/** Susun perintah make:module lewat form. Tidak menjalankan apa pun; hasilnya disalin ke terminal. */
const CommandBuilder = () => {
  const [state, setState] = useState<BuilderState>(EMPTY_STATE);
  const moduleListId = useId();
  const update = (changes: Partial<BuilderState>) => setState((current) => ({ ...current, ...changes }));

  const updateField = (id: number, changes: Partial<BuilderField>) =>
    setState((current) => ({
      ...current,
      fields: current.fields.map((field) => (field.id === id ? { ...field, ...changes } : field)),
    }));

  const moveField = (index: number, step: -1 | 1) =>
    setState((current) => {
      const fields = [...current.fields];
      const [field] = fields.splice(index, 1);
      if (field) fields.splice(index + step, 0, field);
      return { ...current, fields };
    });

  const errors = getErrors(state);
  const isReady = !hasErrors(errors);
  // Form yang baru dibuka tidak langsung penuh pesan salah
  const shown = isPristine(state) ? { fields: {} } : errors;
  const result = isReady ? getResult(state) : null;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <datalist id={moduleListId}>
        {PERMISSION_MODULES.map(({ key }) => (
          <option key={key} value={key} />
        ))}
      </datalist>

      <div className="flex min-w-0 flex-col gap-6">
        <UIContentCard>
          <h2 className="text-lg font-semibold">Modul</h2>
          <p className="mb-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
            Isi formnya, lalu salin perintahnya ke terminal. Halaman ini tidak membuat file apa pun. Penjelasan tiap pilihan
            ada di{" "}
            <Link
              to="/documentations/module-generator"
              className="text-primary-600 underline dark:text-primary-400"
            >
              panduan Module Generator
            </Link>
            .
          </p>

          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
            <span>Mulai dari contoh:</span>
            {EXAMPLES.map(({ label, command }) => (
              <BaseButton key={label} size="xs" variant="outline" onClick={() => setState(parseCommand(command))}>
                {label}
              </BaseButton>
            ))}
            {!isPristine(state) && (
              <BaseButton size="xs" variant="ghost" onClick={() => setState(EMPTY_STATE)}>
                Kosongkan
              </BaseButton>
            )}
          </div>

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <UIFormField
              label="Nama modul"
              isRequired
              error={shown.name}
              helperText="Bahasa Inggris dan jamak, mis. blog-posts."
            >
              <BaseTextInput
                name="module-name"
                autoComplete="off"
                placeholder="products"
                value={state.name}
                onChange={(event) => update({ name: toSlug(event.target.value) })}
              />
            </UIFormField>
            <UIFormField label="Bentuk tunggal" helperText="Isi hanya jika tidak lazim, mis. news-item untuk news.">
              <BaseTextInput
                name="module-singular"
                autoComplete="off"
                value={state.singular}
                onChange={(event) => update({ singular: toSlug(event.target.value) })}
              />
            </UIFormField>
          </div>
        </UIContentCard>

        <UIContentCard>
          <h2 className="text-lg font-semibold">Field</h2>
          {state.fields.length === 0 ? (
            <p className="mb-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
              Tanpa field, modulnya memakai <code>{DEFAULT_FIELDS.join(" ")}</code>.
            </p>
          ) : (
            <ul className="my-4 space-y-4">
              {state.fields.map((field, index) => (
                <FieldRow
                  key={field.id}
                  field={field}
                  index={index}
                  error={shown.fields[field.id]}
                  moduleListId={moduleListId}
                  columns={state.columns}
                  isLast={index === state.fields.length - 1}
                  onChange={(changes) => updateField(field.id, changes)}
                  onMove={(step) => moveField(index, step)}
                  onRemove={() => update({ fields: state.fields.filter(({ id }) => id !== field.id) })}
                />
              ))}
            </ul>
          )}
          {shown.general && (
            <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">
              {shown.general}
            </p>
          )}
          <BaseButton
            variant="outline"
            leftIcon={<Plus />}
            onClick={() => update({ fields: [...state.fields, createField()] })}
          >
            Tambah field
          </BaseButton>
        </UIContentCard>

        <UIContentCard>
          <h2 className="text-lg font-semibold">Layout form</h2>
          <p className="mb-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
            Tentukan jumlah kolomnya di sini. Lebar tiap field dan pembagian bagiannya diatur di daftar Field di atas.
          </p>
          <div className="mb-4 flex flex-wrap gap-4">
            <BaseSegmentedControl
              ariaLabel="Jumlah kolom form"
              options={FORM_COLUMNS.map((columns) => ({ label: `${columns} kolom`, value: String(columns) }))}
              value={String(state.columns)}
              onChange={(value) => update({ columns: Number(value) })}
            />
            {hasSections(state) && (
              <BaseSegmentedControl
                ariaLabel="Tampilan bagian"
                options={[
                  { label: "Bagian berurutan", value: "stacked" },
                  { label: "Bagian dalam tab", value: "tabs" },
                ]}
                value={state.isTabbed ? "tabs" : "stacked"}
                onChange={(value) => update({ isTabbed: value === "tabs" })}
              />
            )}
          </div>
          <LayoutPreview fields={state.fields} columns={state.columns} isTabbed={state.isTabbed && hasSections(state)} />
        </UIContentCard>

        <UIContentCard>
          <h2 className="mb-4 text-lg font-semibold">Pilihan lain</h2>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <UIFormField
              label="Jadikan tab di modul"
              error={shown.parent}
              helperText="Nama modul induknya. Kosongkan jika berdiri sendiri."
            >
              <BaseTextInput
                name="module-parent"
                autoComplete="off"
                placeholder="projects"
                list={moduleListId}
                value={state.parent}
                onChange={(event) => update({ parent: toSlug(event.target.value) })}
              />
            </UIFormField>
            <UIFormField
              label="Folder grup"
              error={shown.group}
              helperText={state.parent ? "Tidak dipakai, karena disimpan di folder induknya." : "Kedalamannya bebas."}
            >
              <BaseTextInput
                name="module-group"
                autoComplete="off"
                placeholder="Sales/Retail"
                disabled={!!state.parent}
                value={state.group}
                onChange={(event) => update({ group: event.target.value.trim() })}
              />
            </UIFormField>
            <UIFormField label="Tabel">
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={state.isClientTable ? "client" : "server"}
                  onChange={(event) => update({ isClientTable: event.target.value === "client" })}
                >
                  <option value="server">Server side (data banyak)</option>
                  <option value="client">Client side (data sedikit)</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </UIFormField>
            <UIFormField label="Jenis id">
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={state.idType}
                  onChange={(event) => update({ idType: event.target.value as BuilderState["idType"] })}
                >
                  <option value="">Bawaan proyek</option>
                  <option value="number">Angka</option>
                  <option value="uuid">UUID</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </UIFormField>
          </div>
          <Checkbox.Root
            checked={state.isHidden || !!state.parent}
            disabled={!!state.parent}
            onCheckedChange={({ checked }) => update({ isHidden: !!checked })}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Tidak tampil di menu sidebar</Checkbox.Label>
          </Checkbox.Root>
        </UIContentCard>
      </div>

      {/* Selalu terlihat: di samping form pada layar lebar, di tepi bawah pada layar lain */}
      <section
        aria-label="Perintah"
        className="sticky bottom-4 z-10 min-w-0 rounded-2xl shadow-lg xl:bottom-auto xl:top-20 xl:shadow-none"
      >
        <UIContentCard>
          <h2 className="mb-2 text-lg font-semibold xl:mb-4">Perintah</h2>
          {result ? (
            <>
              <UICodeSnippet
                code={buildCommand(state)}
                language="bash"
                showLineNumbers={false}
                isWrappedByDefault
                maxHeight="12rem"
              />
              <dl className="mt-4 hidden space-y-3 text-sm xl:block">
                {[
                  ["Halaman", result.address],
                  ["Folder", result.folder],
                  ["Endpoint", result.endpoint],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-gray-600 dark:text-gray-400">{label}</dt>
                    <dd className="break-words">
                      <code className="text-xs">{value}</code>
                    </dd>
                  </div>
                ))}
              </dl>
              {(state.parent || state.fields.some(({ type }) => type === "relation")) && (
                <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
                  Pastikan modul yang dituju sudah ada. Itu baru diperiksa saat perintahnya dijalankan.
                </p>
              )}
            </>
          ) : (
            <p role="status" className="text-sm text-gray-600 dark:text-gray-400">
              {isPristine(state)
                ? "Isi nama modulnya dulu, atau mulai dari contoh."
                : "Perintahnya muncul setelah isian yang ditandai diperbaiki."}
            </p>
          )}
        </UIContentCard>
      </section>
    </div>
  );
};

export default CommandBuilder;
