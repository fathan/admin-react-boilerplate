import { Stack } from "@chakra-ui/react";

import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { DocLink } from "../../../InputTypes/Shared/DocLink";
import { FIELD_ROWS } from "../../Shared/fieldProps";
import { SavedMessage } from "../../Shared/SavedMessage";
import { CONTACT_OPTIONS, DEPARTMENT_OPTIONS, useProfileForm } from "../../Shared/useProfileForm";

const BasicDemo = () => {
  const { register, submit, reset, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit} className="w-full max-w-3xl">
      <UIFormField orientation="horizontal" label="Nama" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" placeholder="Nama lengkap" registration={register("name")} />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Email" isRequired error={errors.email?.message}>
        <BaseTextInput name="email" type="email" placeholder="nama@contoh.com" registration={register("email")} />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Telepon" helperText="Opsional" error={errors.phone?.message}>
        <BaseTextInput name="phone" type="tel" registration={register("phone")} />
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

const InputsDemo = () => {
  const { register, control, submit, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit} className="w-full max-w-3xl">
      <UIFormField orientation="horizontal" label="Nama" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" registration={register("name")} />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Email" isRequired error={errors.email?.message}>
        <BaseTextInput name="email" type="email" registration={register("email")} />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Departemen" error={errors.department?.message}>
        <BaseSelectInput name="department" control={control} options={DEPARTMENT_OPTIONS} placeholder="Pilih departemen" />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Hubungi lewat" error={errors.contact?.message}>
        <BaseRadioGroup name="contact" control={control} options={CONTACT_OPTIONS} />
      </UIFormField>
      <UIFormField orientation="horizontal" label="Bio" helperText="Maksimal 200 karakter" error={errors.bio?.message}>
        <BaseTextArea name="bio" rows={3} registration={register("bio")} />
      </UIFormField>
      <UIFormField orientation="horizontal">
        <BaseSwitchInput name="isActive" control={control} label="Akun aktif" />
      </UIFormField>

      <UIFormActions actions={[{ label: "Simpan", type: "submit", isLoading: isSubmitting }]} />
      <SavedMessage name={savedName} />
    </AppFormWrapper>
  );
};

const LabelWidthDemo = () => {
  const { register, submit, savedName, formState: { errors, isSubmitting } } = useProfileForm();

  return (
    <AppFormWrapper onSubmit={submit} className="w-full max-w-3xl">
      <UIFormField orientation="horizontal" labelWidth="16rem" label="Nama sesuai kartu identitas" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" registration={register("name")} />
      </UIFormField>
      <UIFormField orientation="horizontal" labelWidth="16rem" label="Email untuk pemberitahuan" isRequired error={errors.email?.message}>
        <BaseTextInput name="email" type="email" registration={register("email")} />
      </UIFormField>

      <UIFormActions actions={[{ label: "Simpan", type: "submit", isLoading: isSubmitting }]} />
      <SavedMessage name={savedName} />
    </AppFormWrapper>
  );
};

const DocHorizontalForm = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Tambahkan <code>orientation=&quot;horizontal&quot;</code> di <code>UIFormField</code> untuk menaruh label di
          kiri input. Di bawah layar <code>md</code> label otomatis pindah ke atas, jadi tidak perlu tampilan khusus
          untuk HP. Error dan petunjuk tetap sejajar dengan input.
        </>
      }
      code={`import UIFormField from "@/components/shared/molecules/UIFormField";

<AppFormWrapper onSubmit={handleSubmit(onSubmit)} className="max-w-3xl">
  <UIFormField orientation="horizontal" label="Nama" isRequired error={errors.name?.message}>
    <BaseTextInput name="name" registration={register("name")} />
  </UIFormField>
  <UIFormField orientation="horizontal" label="Telepon" helperText="Opsional">
    <BaseTextInput name="phone" type="tel" registration={register("phone")} />
  </UIFormField>

  <UIFormActions actions={[{ label: "Simpan", type: "submit", isLoading: isSubmitting }]} />
</AppFormWrapper>`}
    >
      <BasicDemo />
    </DocExample>

    <DocExample
      title="2. Berbagai jenis input"
      description={
        <>
          Bekerja dengan semua atom input. Field tanpa <code>label</code>, seperti switch di bawah, tetap sejajar di
          kolom input.
        </>
      }
      code={`<UIFormField orientation="horizontal" label="Departemen">
  <BaseSelectInput name="department" control={control} options={DEPARTMENT_OPTIONS} />
</UIFormField>

<UIFormField orientation="horizontal" label="Hubungi lewat">
  <BaseRadioGroup name="contact" control={control} options={CONTACT_OPTIONS} />
</UIFormField>

<UIFormField orientation="horizontal" label="Bio" helperText="Maksimal 200 karakter">
  <BaseTextArea name="bio" rows={3} registration={register("bio")} />
</UIFormField>

{/* Tanpa label: tetap di kolom input */}
<UIFormField orientation="horizontal">
  <BaseSwitchInput name="isActive" control={control} label="Akun aktif" />
</UIFormField>`}
    >
      <InputsDemo />
    </DocExample>

    <DocExample
      title="3. Lebar label"
      description={
        <>
          Lebar kolom label bawaannya <code>10rem</code>. Untuk label yang lebih panjang, atur dengan{" "}
          <code>labelWidth</code>. Pakai nilai yang sama di semua field supaya inputnya rata.
        </>
      }
      code={`const LABEL_WIDTH = "16rem";

<UIFormField orientation="horizontal" labelWidth={LABEL_WIDTH} label="Nama sesuai kartu identitas">
  <BaseTextInput name="name" registration={register("name")} />
</UIFormField>
<UIFormField orientation="horizontal" labelWidth={LABEL_WIDTH} label="Email untuk pemberitahuan">
  <BaseTextInput name="email" type="email" registration={register("email")} />
</UIFormField>`}
    >
      <LabelWidthDemo />
    </DocExample>

    <DocExample
      title="4. Props dan panduan"
      description="Ringkasan props UIFormField dan kapan memakai tata letak ini."
      code={`<UIFormField
  orientation="horizontal"  // default "vertical"
  labelWidth="12rem"        // default "10rem"
  label="Email"
  error={errors.email?.message}
>
  <BaseTextInput name="email" registration={register("email")} />
</UIFormField>`}
    >
      <DocPropsTable caption="Props UIFormField" rows={FIELD_ROWS} />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Cocok untuk halaman pengaturan dan form edit di desktop, dengan label yang pendek.</li>
        <li>Pakai satu kolom field saja. Dua kolom horizontal membuat inputnya terlalu sempit.</li>
        <li>
          Titik pindahnya mengikuti lebar layar, bukan lebar wadah. Di dalam modal atau drawer yang sempit, pakai{" "}
          <DocLink to="form/layouts/vertical">Vertical Form</DocLink>.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocHorizontalForm;
