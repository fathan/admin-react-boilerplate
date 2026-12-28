import { Stack } from "@chakra-ui/react";

import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { DocLink } from "../../../InputTypes/Shared/DocLink";
import { FIELD_ROWS } from "../../Shared/fieldProps";
import { FormSection } from "../../Shared/FormSection";
import { SavedMessage } from "../../Shared/SavedMessage";
import { DEPARTMENT_OPTIONS, useProfileForm } from "../../Shared/useProfileForm";

const BasicDemo = () => {
  const { register, submit, reset, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit} className="w-full max-w-xl">
      <UIFormField label="Nama" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" placeholder="Nama lengkap" registration={register("name")} />
      </UIFormField>
      <UIFormField label="Email" isRequired error={errors.email?.message}>
        <BaseTextInput name="email" type="email" placeholder="nama@contoh.com" registration={register("email")} />
      </UIFormField>
      <UIFormField label="Bio" error={errors.bio?.message} helperText="Maksimal 200 karakter">
        <BaseTextArea name="bio" rows={3} registration={register("bio")} />
      </UIFormField>

      <UIFormActions
        actions={[
          { label: "Reset", variant: "ghost", colorPalette: "gray", onClick: reset },
          { label: "Simpan", type: "submit", isLoading: isSubmitting },
        ]}
      />
      <SavedMessage name={savedName} />
    </AppFormWrapper>
  );
};

const GridDemo = () => {
  const { register, control, submit, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit}>
      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        <UIFormField label="Nama" isRequired error={errors.name?.message}>
          <BaseTextInput name="name" registration={register("name")} />
        </UIFormField>
        <UIFormField label="Email" isRequired error={errors.email?.message}>
          <BaseTextInput name="email" type="email" registration={register("email")} />
        </UIFormField>
        <UIFormField label="Jabatan" error={errors.position?.message}>
          <BaseTextInput name="position" registration={register("position")} />
        </UIFormField>
        <UIFormField label="Departemen" error={errors.department?.message}>
          <BaseSelectInput name="department" control={control} options={DEPARTMENT_OPTIONS} placeholder="Pilih departemen" />
        </UIFormField>
        <UIFormField label="Alamat" error={errors.address?.message} className="md:col-span-2">
          <BaseTextArea name="address" rows={3} registration={register("address")} />
        </UIFormField>
      </div>

      <UIFormActions actions={[{ label: "Simpan", type: "submit", isLoading: isSubmitting }]} />
      <SavedMessage name={savedName} />
    </AppFormWrapper>
  );
};

const SectionDemo = () => {
  const { register, submit, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit} className="space-y-6">
      <FormSection title="Data diri" description="Dipakai untuk masuk dan menerima pemberitahuan.">
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <UIFormField label="Nama" isRequired error={errors.name?.message}>
            <BaseTextInput name="name" registration={register("name")} />
          </UIFormField>
          <UIFormField label="Email" isRequired error={errors.email?.message}>
            <BaseTextInput name="email" type="email" registration={register("email")} />
          </UIFormField>
        </div>
      </FormSection>

      <FormSection title="Alamat" description="Tujuan pengiriman dokumen.">
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <UIFormField label="Kota" error={errors.city?.message}>
            <BaseTextInput name="city" registration={register("city")} />
          </UIFormField>
          <UIFormField label="Kode pos" error={errors.postalCode?.message}>
            <BaseTextInput name="postalCode" inputMode="numeric" registration={register("postalCode")} />
          </UIFormField>
        </div>
      </FormSection>

      <UIFormActions actions={[{ label: "Simpan", type: "submit", isLoading: isSubmitting }]} />
      <SavedMessage name={savedName} />
    </AppFormWrapper>
  );
};

const DocVerticalForm = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Label berada di atas input. Ini tata letak bawaan <code>UIFormField</code>, paling mudah dibaca, dan sama di
          semua ukuran layar. Kirim form kosong untuk melihat pesan error.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";

const { register, reset, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues });

<AppFormWrapper onSubmit={handleSubmit(onSubmit)} className="max-w-xl">
  <UIFormField label="Nama" isRequired error={errors.name?.message}>
    <BaseTextInput name="name" registration={register("name")} />
  </UIFormField>
  <UIFormField label="Email" isRequired error={errors.email?.message}>
    <BaseTextInput name="email" type="email" registration={register("email")} />
  </UIFormField>
  <UIFormField label="Bio" error={errors.bio?.message} helperText="Maksimal 200 karakter">
    <BaseTextArea name="bio" rows={3} registration={register("bio")} />
  </UIFormField>

  <UIFormActions
    actions={[
      { label: "Reset", variant: "ghost", colorPalette: "gray", onClick: () => reset() },
      { label: "Simpan", type: "submit", isLoading: isSubmitting },
    ]}
  />
</AppFormWrapper>`}
    >
      <BasicDemo />
    </DocExample>

    <DocExample
      title="2. Dua kolom"
      description={
        <>
          Bungkus field dengan grid untuk memendekkan form. Di HP tetap satu kolom, dan dua kolom mulai layar{" "}
          <code>md</code>. Field yang butuh ruang memakai <code>md:col-span-2</code>.
        </>
      }
      code={`<div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
  <UIFormField label="Nama" isRequired error={errors.name?.message}>
    <BaseTextInput name="name" registration={register("name")} />
  </UIFormField>
  <UIFormField label="Departemen" error={errors.department?.message}>
    <BaseSelectInput name="department" control={control} options={DEPARTMENT_OPTIONS} />
  </UIFormField>

  {/* Selebar dua kolom */}
  <UIFormField label="Alamat" error={errors.address?.message} className="md:col-span-2">
    <BaseTextArea name="address" rows={3} registration={register("address")} />
  </UIFormField>
</div>`}
    >
      <GridDemo />
    </DocExample>

    <DocExample
      title="3. Dikelompokkan per bagian"
      description={
        <>
          Untuk form panjang, kelompokkan field yang berkaitan. <code>fieldset</code> dan <code>legend</code> membuat
          screen reader ikut membacakan nama kelompoknya.
        </>
      }
      code={`<fieldset className="m-0 min-w-0 border-0 p-0">
  <legend className="p-0 font-semibold">Alamat</legend>
  <p className="mb-4 mt-1 text-sm text-gray-500 dark:text-gray-400">Tujuan pengiriman dokumen.</p>

  <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
    <UIFormField label="Kota" error={errors.city?.message}>
      <BaseTextInput name="city" registration={register("city")} />
    </UIFormField>
    <UIFormField label="Kode pos" error={errors.postalCode?.message}>
      <BaseTextInput name="postalCode" inputMode="numeric" registration={register("postalCode")} />
    </UIFormField>
  </div>
</fieldset>`}
    >
      <SectionDemo />
    </DocExample>

    <DocExample
      title="4. Props dan panduan"
      description="Ringkasan props UIFormField dan kapan memakai tata letak ini."
      code={`<UIFormField
  label="Email"
  isRequired
  helperText="Dipakai untuk masuk"
  error={errors.email?.message}
>
  <BaseTextInput name="email" registration={register("email")} />
</UIFormField>`}
    >
      <DocPropsTable caption="Props UIFormField" rows={FIELD_ROWS} />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Pilihan utama untuk sebagian besar form, terutama yang sering diisi lewat HP.</li>
        <li>Cocok untuk label yang panjang, karena tidak dibatasi lebar kolom.</li>
        <li>
          Untuk halaman pengaturan dengan label pendek, lihat{" "}
          <DocLink to="form/layouts/horizontal">Horizontal Form</DocLink>. Untuk form yang panjang, lihat{" "}
          <DocLink to="form/layouts/sticky">Sticky Form</DocLink>.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocVerticalForm;
