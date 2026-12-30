import { useId, useState } from "react";
import { NativeSelect } from "@chakra-ui/react";

import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { PERMISSION_MODULES } from "@/config/permissions";
import {
  buildAddCommand,
  getAddErrors,
  getPlaces,
  hasErrors,
  hasMarks,
  hasOwnTabs,
  hasSections,
  mergeFields,
  type BuilderField,
  type BuilderState,
} from "../command";
import { CommandPanel } from "./CommandPanel";
import { DetailControl } from "./DetailControl";
import { FieldList } from "./FieldList";
import { LayoutPreview } from "./LayoutPreview";

/** Susun perintah add:field untuk modul yang sudah ada. */
export const AddFieldBuilder = ({ modules }: { modules: BuilderState[] }) => {
  const [name, setName] = useState("");
  const [added, setAdded] = useState<BuilderField[]>([]);
  const [after, setAfter] = useState("");
  /** `null` berarti tidak diubah. */
  const [detail, setDetail] = useState<boolean | null>(null);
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
    setDetail(null);
  };

  const errors = current ? getAddErrors(current, added, after) : { fields: {} };
  const places = current ? getPlaces(current) : [];
  const lastPlace = places.filter(({ isInList }) => !isInList).pop();
  const isAtEnd = hasMarks(added);
  const merged = current ? mergeFields(current, added, after) : [];
  const canUseTabs = hasSections({ fields: merged }) || hasOwnTabs({ fields: merged });
  const isDetailTabbed = canUseTabs && (detail ?? current?.isDetailTabbed ?? false);
  const isDetailChanged = !!current && isDetailTabbed !== current.isDetailTabbed;
  const isReady = !!current && (added.length > 0 || isDetailChanged) && !hasErrors(errors);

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
              <FieldList
                fields={added}
                errors={errors.fields}
                generalError={errors.general}
                columns={current.columns}
                moduleListId={moduleListId}
                isAddition
                onChange={setAdded}
              />
            </UIContentCard>

            <UIContentCard>
              <h2 className="mb-4 text-lg font-semibold">Form setelah ditambah</h2>
              <LayoutPreview
                fields={merged}
                columns={current.columns}
                isTabbed={current.isTabbed}
                addedIds={added.map(({ id }) => id)}
              />
              {canUseTabs && <DetailControl isTabbed={isDetailTabbed} onChange={setDetail} />}
            </UIContentCard>
          </>
        )}
      </div>

      <CommandPanel>
        {isReady ? (
          <>
            <UICodeSnippet
              code={buildAddCommand(current, added, after, isDetailTabbed)}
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
                : "Tambahkan field, atau ganti tampilan halaman detailnya."}
          </p>
        )}
      </CommandPanel>
    </div>
  );
};
