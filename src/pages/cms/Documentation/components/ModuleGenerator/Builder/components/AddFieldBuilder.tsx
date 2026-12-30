import { useId, useState } from "react";
import { NativeSelect } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { PERMISSION_MODULES } from "@/config/permissions";
import {
  buildAddCommand,
  createField,
  getAddErrors,
  getPlaces,
  hasErrors,
  hasMarks,
  mergeFields,
  type BuilderField,
  type BuilderState,
} from "../command";
import { CommandPanel } from "./CommandPanel";
import { FieldRow } from "./FieldRow";
import { LayoutPreview } from "./LayoutPreview";

/** Susun perintah add:field untuk modul yang sudah ada. */
export const AddFieldBuilder = ({ modules }: { modules: BuilderState[] }) => {
  const [name, setName] = useState("");
  const [added, setAdded] = useState<BuilderField[]>([]);
  const [after, setAfter] = useState("");
  const moduleListId = useId();
  const current = modules.find((module) => module.name === name);

  if (!modules.length) {
    return (
      <UIContentCard>
        <h2 className="text-lg font-semibold">Belum ada modul yang bisa ditambah</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Yang tampil di sini adalah modul yang punya <code>module.json</code>. File itu dibuat otomatis oleh{" "}
          <code>make:module</code>. Untuk modul yang lebih lama, jalankan <code>npm run add:field nama-modul nama:tipe</code>;
          perintahnya menjelaskan cara membuat file itu.
        </p>
      </UIContentCard>
    );
  }

  const choose = (next: string) => {
    setName(next);
    setAfter("");
    setAdded((fields) => (next && !fields.length ? [createField()] : fields));
  };
  const change = (id: number, changes: Partial<BuilderField>) =>
    setAdded((fields) => fields.map((field) => (field.id === id ? { ...field, ...changes } : field)));
  const move = (index: number, step: -1 | 1) =>
    setAdded((fields) => {
      const next = [...fields];
      const [field] = next.splice(index, 1);
      if (field) next.splice(index + step, 0, field);
      return next;
    });

  const errors = current ? getAddErrors(current, added, after) : { fields: {} };
  const isReady = !!current && added.length > 0 && !hasErrors(errors);
  const places = current ? getPlaces(current) : [];
  const lastPlace = places.filter(({ isInList }) => !isInList).pop();
  const isAtEnd = hasMarks(added);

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
            Pilih modulnya, isi field barunya, lalu salin perintahnya ke terminal. Ubahan Anda di file modulnya tetap
            dipertahankan.
          </p>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <UIFormField label="Modul yang ditambah" isRequired>
              <NativeSelect.Root>
                <NativeSelect.Field value={name} onChange={(event) => choose(event.target.value)}>
                  <option value="">Pilih modul</option>
                  {modules.map((module) => (
                    <option key={module.name} value={module.name}>
                      {module.parent ? `${module.name} (tab di ${module.parent})` : module.name}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </UIFormField>
            {current && (
              <UIFormField
                label="Letak"
                helperText={isAtEnd ? "Tab, bagian, dan daftar baru selalu ditambahkan paling bawah." : undefined}
              >
                <NativeSelect.Root disabled={isAtEnd}>
                  <NativeSelect.Field value={isAtEnd ? "" : after} onChange={(event) => setAfter(event.target.value)}>
                    <option value="">{isAtEnd ? "Paling bawah" : `Otomatis, setelah ${lastPlace?.path}`}</option>
                    {places.map(({ path, isInList }) => (
                      <option key={path} value={path}>
                        {`Setelah ${path}${isInList ? " (di dalam daftar)" : ""}`}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </UIFormField>
            )}
          </div>
        </UIContentCard>

        {current && (
          <>
            <UIContentCard>
              <h2 className="text-lg font-semibold">Field baru</h2>
              {added.length > 0 && (
                <ul className="my-4 space-y-4">
                  {added.map((field, index) => (
                    <FieldRow
                      key={field.id}
                      field={field}
                      index={index}
                      isAddition
                      error={errors.fields[field.id]}
                      moduleListId={moduleListId}
                      columns={current.columns}
                      isLast={index === added.length - 1}
                      onChange={(changes) => change(field.id, changes)}
                      onMove={(step) => move(index, step)}
                      onRemove={() => setAdded((fields) => fields.filter(({ id }) => id !== field.id))}
                    />
                  ))}
                </ul>
              )}
              {errors.general && (
                <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">
                  {errors.general}
                </p>
              )}
              <BaseButton
                variant="outline"
                className={added.length ? "" : "mt-4"}
                leftIcon={<Plus />}
                onClick={() => setAdded((fields) => [...fields, createField()])}
              >
                Tambah field
              </BaseButton>
            </UIContentCard>

            <UIContentCard>
              <h2 className="mb-4 text-lg font-semibold">Form setelah ditambah</h2>
              <LayoutPreview
                fields={mergeFields(current, added, after)}
                columns={current.columns}
                isTabbed={current.isTabbed}
                addedIds={added.map(({ id }) => id)}
              />
            </UIContentCard>
          </>
        )}
      </div>

      <CommandPanel>
        {isReady ? (
          <>
            <UICodeSnippet
              code={buildAddCommand(current, added, after)}
              language="bash"
              showLineNumbers={false}
              isWrappedByDefault
              maxHeight="12rem"
            />
            <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
              Commit dulu sebelum menjalankannya, supaya hasilnya mudah diperiksa dan dibatalkan.
            </p>
          </>
        ) : (
          <p role="status" className="text-sm text-gray-600 dark:text-gray-400">
            {!current
              ? "Pilih modulnya dulu."
              : added.length
                ? "Perintahnya muncul setelah isian yang ditandai diperbaiki."
                : "Tambahkan minimal satu field."}
          </p>
        )}
      </CommandPanel>
    </div>
  );
};
