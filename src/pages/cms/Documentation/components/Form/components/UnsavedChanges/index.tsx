import { Button, Stack } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocFormUnsavedChanges = () => {
  const {
    register,
    reset,
    formState: { isDirty },
  } = useForm({ defaultValues: { title: "Judul lama" } });

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppUnsavedChangesGuard</code> meminta konfirmasi saat user meninggalkan form yang sudah diubah. Ubah
            judulnya, lalu klik link atau muat ulang halaman.
          </>
        }
        code={`import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";

const { formState: { isDirty } } = useForm({ defaultValues });
const { mutate, isPending } = useUpdatePost();

<form onSubmit={...}>
  <AppUnsavedChangesGuard when={isDirty && !isPending} />
  ...
</form>`}
      >
        <AppUnsavedChangesGuard
          when={isDirty}
          title="Tinggalkan halaman?"
          description="Perubahan yang belum disimpan akan hilang."
          leaveText="Tinggalkan"
          stayText="Lanjut mengedit"
        />
        <UIFormField label="Judul" helperText={isDirty ? "Ada perubahan yang belum disimpan" : "Belum ada perubahan"}>
          <BaseTextInput name="title" registration={register("title")} />
        </UIFormField>
        <div className="flex flex-wrap items-center gap-4">
          <Button asChild variant="outline">
            <Link to="/dashboard">Pindah ke Dashboard</Link>
          </Button>
          <Button variant="ghost" disabled={!isDirty} onClick={() => reset()}>
            Kembalikan judul
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="2. Props"
        description="Ringkasan props AppUnsavedChangesGuard."
        code={`interface AppUnsavedChangesGuardProps {
  when: boolean;          // true selama ada perubahan yang belum disimpan
  title?: string;         // default "Leave without saving?"
  description?: string;
  leaveText?: string;     // default "Leave"
  stayText?: string;      // default "Keep editing"
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Sertakan <code>!isPending</code>, supaya pindah halaman setelah berhasil menyimpan tidak ditahan.
          </li>
          <li>Saat tab ditutup atau dimuat ulang, teks peringatannya ditentukan oleh browser.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocFormUnsavedChanges;
