import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { DocLink } from "../../../InputTypes/Shared/DocLink";
import { FormSection } from "../../Shared/FormSection";
import { SavedMessage } from "../../Shared/SavedMessage";
import { DEPARTMENT_OPTIONS, useProfileForm } from "../../Shared/useProfileForm";

const ACTIONS_ROWS: DocPropsRow[] = [
  { name: "actions", type: "UIFormActionButton[]", note: "Daftar tombol, dari kiri ke kanan." },
  { name: "isSticky", type: "boolean", defaultValue: "false", note: "Tombol menempel di tepi bawah layar selama form masih terlihat." },
  { name: "align", type: '"left" | "center" | "right" | "between"', defaultValue: '"right"', note: "Posisi tombol." },
  { name: "className", type: "string", note: "Kelas tambahan untuk pembungkusnya." },
];

/** Isi form yang cukup panjang untuk di-scroll. */
const LongFields = ({ form }: { form: ReturnType<typeof useProfileForm> }) => {
  const { register, control, formState: { errors } } = form;

  return (
    <div className="space-y-6">
      <FormSection title="Data diri" description="Dipakai untuk masuk dan menerima pemberitahuan.">
        <UIFormField label="Nama" isRequired error={errors.name?.message}>
          <BaseTextInput name="name" registration={register("name")} />
        </UIFormField>
        <UIFormField label="Email" isRequired error={errors.email?.message}>
          <BaseTextInput name="email" type="email" registration={register("email")} />
        </UIFormField>
        <UIFormField label="Telepon" error={errors.phone?.message}>
          <BaseTextInput name="phone" type="tel" registration={register("phone")} />
        </UIFormField>
      </FormSection>

      <FormSection title="Pekerjaan" description="Tampil di profil dan struktur organisasi.">
        <UIFormField label="Jabatan" error={errors.position?.message}>
          <BaseTextInput name="position" registration={register("position")} />
        </UIFormField>
        <UIFormField label="Departemen" error={errors.department?.message}>
          <BaseSelectInput name="department" control={control} options={DEPARTMENT_OPTIONS} placeholder="Pilih departemen" />
        </UIFormField>
        <UIFormField label="Bio" helperText="Maksimal 200 karakter" error={errors.bio?.message}>
          <BaseTextArea name="bio" rows={4} registration={register("bio")} />
        </UIFormField>
      </FormSection>

      <FormSection title="Alamat" description="Tujuan pengiriman dokumen.">
        <UIFormField label="Alamat" error={errors.address?.message}>
          <BaseTextArea name="address" rows={3} registration={register("address")} />
        </UIFormField>
        <UIFormField label="Kota" error={errors.city?.message}>
          <BaseTextInput name="city" registration={register("city")} />
        </UIFormField>
        <UIFormField label="Kode pos" error={errors.postalCode?.message}>
          <BaseTextInput name="postalCode" inputMode="numeric" registration={register("postalCode")} />
        </UIFormField>
      </FormSection>
    </div>
  );
};

const BottomDemo = () => {
  const form = useProfileForm();

  return (
    <AppFormWrapper onSubmit={form.submit} className="[&_:is(input,textarea)]:scroll-mb-24 [&_:is(input,textarea)]:scroll-mt-24">
      <LongFields form={form} />
      <SavedMessage name={form.savedName} />
      <UIFormActions
        isSticky
        actions={[
          { label: "Reset", variant: "ghost", colorPalette: "gray", onClick: form.reset },
          { label: "Simpan", type: "submit", isLoading: form.formState.isSubmitting },
        ]}
      />
    </AppFormWrapper>
  );
};

const TopDemo = () => {
  const form = useProfileForm();

  return (
    <AppFormWrapper onSubmit={form.submit} className="[&_:is(input,textarea)]:scroll-mt-44">
      <div className="sticky top-16 z-10 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white py-3 dark:border-white/10 dark:bg-dark-surface">
        <div>
          <p className="font-semibold">Edit karyawan</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {form.formState.isDirty ? "Ada perubahan yang belum disimpan" : "Belum ada perubahan"}
          </p>
          <SavedMessage name={form.savedName} />
        </div>
        <div className="flex gap-2">
          <BaseButton variant="ghost" onClick={form.reset}>
            Reset
          </BaseButton>
          <BaseButton type="submit" colorPalette="primary" isLoading={form.formState.isSubmitting}>
            Simpan
          </BaseButton>
        </div>
      </div>

      <LongFields form={form} />
    </AppFormWrapper>
  );
};

const DocStickyForm = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Tombol menempel di bawah"
      description={
        <>
          Untuk form panjang, <code>isSticky</code> di <code>UIFormActions</code> membuat tombol simpan selalu
          terjangkau. Scroll form ini: tombolnya menempel di tepi bawah layar, lalu kembali ke tempatnya di akhir form.
        </>
      }
      code={`import UIFormActions from "@/components/shared/molecules/UIFormActions";

<AppFormWrapper
  onSubmit={handleSubmit(onSubmit)}
  // Input yang error tidak tertutup header dan tombol saat difokuskan
  className="[&_:is(input,textarea)]:scroll-mb-24 [&_:is(input,textarea)]:scroll-mt-24"
>
  {/* ...field... */}

  <UIFormActions
    isSticky
    actions={[
      { label: "Reset", variant: "ghost", colorPalette: "gray", onClick: () => reset() },
      { label: "Simpan", type: "submit", isLoading: isSubmitting },
    ]}
  />
</AppFormWrapper>`}
    >
      <BottomDemo />
    </DocExample>

    <DocExample
      title="2. Bar menempel di atas"
      description={
        <>
          Judul, status, dan tombol berada dalam satu bar di bawah header aplikasi. Cocok untuk halaman edit, karena
          user selalu tahu data apa yang sedang diubah. <code>top-16</code> sama dengan tinggi header (64px).
        </>
      }
      code={`const { formState: { isDirty, isSubmitting } } = form;

<AppFormWrapper onSubmit={handleSubmit(onSubmit)} className="[&_:is(input,textarea)]:scroll-mt-44">
  <div className="sticky top-16 z-10 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white py-3 dark:border-white/10 dark:bg-dark-surface">
    <div>
      <p className="font-semibold">Edit karyawan</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {isDirty ? "Ada perubahan yang belum disimpan" : "Belum ada perubahan"}
      </p>
    </div>
    <div className="flex gap-2">
      <BaseButton variant="ghost" onClick={() => reset()}>Reset</BaseButton>
      <BaseButton type="submit" colorPalette="primary" isLoading={isSubmitting}>Simpan</BaseButton>
    </div>
  </div>

  {/* ...field... */}
</AppFormWrapper>`}
    >
      <TopDemo />
    </DocExample>

    <DocExample
      title="3. Props dan panduan"
      description="Ringkasan props UIFormActions dan hal yang perlu diperhatikan saat memakai sticky."
      code={`// Tidak menempel: ada induk yang memotong isinya
<div className="overflow-hidden">
  <UIFormActions isSticky actions={actions} />
</div>

// Menempel: overflow induknya dibiarkan "visible"
<div>
  <UIFormActions isSticky actions={actions} />
</div>`}
    >
      <DocPropsTable caption="Props UIFormActions" rows={ACTIONS_ROWS} />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Pakai hanya untuk form yang lebih tinggi dari layar. Untuk form pendek, tombol biasa sudah cukup.</li>
        <li>Pilih salah satu, atas atau bawah. Dua bar sekaligus memakan terlalu banyak ruang di HP.</li>
        <li>
          Jangan beri <code>overflow-hidden</code> atau <code>overflow-auto</code> di induk form, karena elemennya
          tidak akan menempel ke layar.
        </li>
        <li>
          Beri <code>scroll-mt-*</code> atau <code>scroll-mb-*</code> di input, supaya input yang error tidak tertutup bar
          saat difokuskan otomatis.
        </li>
        <li>
          Lengkapi dengan <DocLink to="form/unsaved-changes">Unsaved Changes</DocLink> supaya isian panjang tidak
          hilang saat user pindah halaman.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocStickyForm;
