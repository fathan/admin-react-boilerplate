import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { BaseCheckbox } from "@/components/shared/atoms/BaseCheckbox";
import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";
import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { COUNTRY_OPTIONS, GENDER_OPTIONS, formSchema, type FormSchemaType } from "./formSchema";

const DEFAULT_VALUES: FormSchemaType = {
  name: "",
  email: "",
  password: "",
  age: undefined as unknown as number,
  description: "",
  gender: "",
  country: null,
  isActive: false,
  agree: false,
};

const COUNTRY_LIST = [...COUNTRY_OPTIONS];

/** Ringkasan prop setiap atom yang dipakai di form ini */
const PROPS_ROWS: { component: string; binding: string; note: string }[] = [
  { component: "BaseTextInput", binding: "registration={register(name)}", note: "Input teks biasa. Label dan error ditampilkan lewat UIFormField." },
  { component: "BasePasswordInput", binding: "registration={register(name)}", note: "Input password dengan tombol tampil/sembunyi." },
  { component: "BaseNumberInput", binding: "registration={register(name, { valueAsNumber: true })}", note: "Input angka. Pakai valueAsNumber agar nilainya berupa number." },
  { component: "BaseTextArea", binding: "registration={register(name)}", note: "Teks panjang. Batas karakter divalidasi di zod." },
  { component: "BaseRadioGroup", binding: "control={control} name options", note: "Pilihan tunggal. Nilai berupa string dari `value` opsi." },
  { component: "BaseSelectInput", binding: "control={control} name options", note: "Select dengan nilai objek `{ label, value }`, atau null jika belum dipilih." },
  { component: "BaseSwitchInput", binding: "control={control} name label", note: "Toggle boolean. Label ditampilkan di dalam komponen." },
  { component: "BaseCheckbox", binding: "control={control} name labelSecondary", note: "Checkbox boolean. Teks di sebelah kanan lewat labelSecondary." },
];

const DocFormBasic = () => {
  const [result, setResult] = useState<FormSchemaType | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = async (data: FormSchemaType) => {
    // Simulasi kirim ke server
    await new Promise((resolve) => setTimeout(resolve, 600));
    setResult(data);
  };

  return (
    <Stack gap={6}>
      <DocExample
        title="Form lengkap"
        description={
          <>
            Contoh form dengan React Hook Form dan validasi zod. Setiap field memakai atom yang sesuai, dan label
            serta pesan error ditampilkan lewat <code>UIFormField</code>. Coba kirim form kosong untuk melihat
            validasi, lalu isi dengan benar.
          </>
        }
        code={`import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } =
  useForm<FormSchemaType>({ resolver: zodResolver(formSchema), defaultValues: DEFAULT_VALUES });

<form onSubmit={handleSubmit(onSubmit)}>
  <UIFormField label="Nama" error={errors.name?.message} isRequired>
    <BaseTextInput name="name" registration={register("name")} placeholder="Nama lengkap" />
  </UIFormField>

  <UIFormField label="Umur" error={errors.age?.message}>
    <BaseNumberInput name="age" registration={register("age", { valueAsNumber: true })} />
  </UIFormField>

  <UIFormField label="Jenis kelamin" error={errors.gender?.message}>
    <BaseRadioGroup name="gender" control={control} options={GENDER_OPTIONS} />
  </UIFormField>

  <UIFormField label="Negara" error={errors.country?.message}>
    <BaseSelectInput name="country" control={control} options={COUNTRY_LIST} />
  </UIFormField>

  <BaseSwitchInput name="isActive" control={control} label="Akun aktif" />
  <BaseCheckbox name="agree" control={control} labelSecondary="Saya menyetujui syarat" />
  {errors.agree && <p>{errors.agree.message}</p>}

  <Button type="submit" loading={isSubmitting}>Kirim</Button>
  <Button type="button" variant="outline" onClick={() => reset(DEFAULT_VALUES)}>Reset</Button>
</form>`}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack gap={4}>
            <UIFormField label="Nama" error={errors.name?.message} isRequired>
              <BaseTextInput name="name" registration={register("name")} placeholder="Nama lengkap" />
            </UIFormField>

            <UIFormField label="Email" error={errors.email?.message} isRequired>
              <BaseTextInput
                name="email"
                type="email"
                placeholder="nama@contoh.com"
                registration={register("email")}
              />
            </UIFormField>

            <UIFormField label="Password" error={errors.password?.message} helperText="Minimal 8 karakter" isRequired>
              <BasePasswordInput name="password" registration={register("password")} />
            </UIFormField>

            <UIFormField label="Umur" error={errors.age?.message} isRequired>
              <BaseNumberInput
                name="age"
                placeholder="17 - 100"
                registration={register("age", { valueAsNumber: true })}
              />
            </UIFormField>

            <UIFormField label="Deskripsi" error={errors.description?.message} helperText="Maksimal 200 karakter">
              <BaseTextArea name="description" placeholder="Ceritakan sedikit tentang diri Anda" registration={register("description")} />
            </UIFormField>

            <UIFormField label="Jenis kelamin" error={errors.gender?.message} isRequired>
              <BaseRadioGroup name="gender" control={control} options={[...GENDER_OPTIONS]} error={errors.gender?.message} />
            </UIFormField>

            <UIFormField label="Negara" error={errors.country?.message} isRequired>
              <BaseSelectInput name="country" control={control} options={COUNTRY_LIST} placeholder="Pilih negara" />
            </UIFormField>

            <BaseSwitchInput name="isActive" control={control} label="Akun aktif" />

            <div>
              <BaseCheckbox name="agree" control={control} labelSecondary="Saya menyetujui syarat dan ketentuan" />
              {errors.agree && (
                <Text color="fg.error" fontSize="sm" mt={1}>
                  {errors.agree.message}
                </Text>
              )}
            </div>

            <Stack direction="row" gap={2} pt={2}>
              <Button type="submit" colorPalette="primary" loading={isSubmitting}>
                Kirim
              </Button>
              <Button type="button" variant="outline" onClick={() => { reset(DEFAULT_VALUES); setResult(null); }}>
                Reset
              </Button>
            </Stack>

            {result && (
              <pre className="overflow-x-auto rounded-lg bg-gray-100 dark:bg-white/5 p-3 text-xs">
                {JSON.stringify({ ...result, password: "••••••••" }, null, 2)}
              </pre>
            )}
          </Stack>
        </form>
      </DocExample>

      <DocExample
        title="Skema validasi (zod)"
        description={
          <>
            Aturan validasi didefinisikan di <code>formSchema.ts</code> dan dipasang ke React Hook Form lewat{" "}
            <code>zodResolver</code>. Tipe <code>FormSchemaType</code> diambil langsung dari skema.
          </>
        }
        code={`import { z } from "zod";

export const formSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(50, "Nama maksimal 50 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  age: z.number({ error: "Umur harus berupa angka" }).int().min(17, "Minimal 17 tahun").max(100),
  description: z.string().max(200, "Maksimal 200 karakter"),
  gender: z.string().min(1, "Pilih jenis kelamin"),
  country: optionSchema.nullable().refine((v) => v !== null, { message: "Pilih negara" }),
  isActive: z.boolean(),
  agree: z.boolean().refine((v) => v === true, { message: "Anda harus menyetujui syarat dan ketentuan" }),
});

export type FormSchemaType = z.infer<typeof formSchema>;`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Validasi berjalan saat submit, lalu ulang setiap field berubah (mode default React Hook Form).</li>
          <li>Pesan error dari zod langsung dipakai sebagai <code>error</code> di UIFormField.</li>
          <li>Field angka wajib memakai <code>valueAsNumber</code> agar tipe cocok dengan skema.</li>
        </ul>
      </DocExample>

      <DocExample
        title="Komponen input yang dipakai"
        description="Ringkasan binding setiap atom di form ini. Atom ini tidak menampilkan label dan error sendiri, jadi bungkus dengan UIFormField."
        code={`// Input yang mendaftar ke React Hook Form
<BaseTextInput name="name" registration={register("name")} />
<BaseNumberInput name="age" registration={register("age", { valueAsNumber: true })} />

// Input yang dikontrol lewat Controller
<BaseRadioGroup name="gender" control={control} options={GENDER_OPTIONS} />
<BaseSelectInput name="country" control={control} options={COUNTRY_LIST} />
<BaseSwitchInput name="isActive" control={control} label="Akun aktif" />
<BaseCheckbox name="agree" control={control} labelSecondary="Setuju" />`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500 dark:text-gray-400">
                <th className="py-2 pr-4 font-medium">Komponen</th>
                <th className="py-2 pr-4 font-medium">Binding</th>
                <th className="py-2 font-medium">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {PROPS_ROWS.map((row) => (
                <tr key={row.component} className="border-b align-top">
                  <td className="py-2 pr-4">
                    <code>{row.component}</code>
                  </td>
                  <td className="py-2 pr-4">
                    <code className="text-xs">{row.binding}</code>
                  </td>
                  <td className="py-2 text-gray-600 dark:text-gray-400">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocFormBasic;
