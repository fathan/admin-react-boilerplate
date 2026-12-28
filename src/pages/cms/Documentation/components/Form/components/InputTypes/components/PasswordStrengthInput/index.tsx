import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { BasePasswordStrengthInput } from "@/components/shared/atoms/BasePasswordStrengthInput";
import {
  createPasswordRules,
  getPasswordStrength,
  type PasswordRule,
} from "@/components/shared/atoms/BasePasswordStrengthInput/utils";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const formSchema = z.object({
  password: z.string().refine((value) => getPasswordStrength(value).isValid, "Password belum memenuhi semua syarat"),
});

const CUSTOM_RULES: PasswordRule[] = [
  ...createPasswordRules({ minLength: 12, symbol: false }),
  {
    id: "notCommon",
    label: "Tidak memuat kata umum (password, admin, qwerty)",
    test: (value) => value !== "" && !/password|admin|qwerty/i.test(value),
    isRequired: true,
  },
];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "name", type: "string", defaultValue: "wajib diisi", note: "Nama field. Dengan control, harus sama dengan nama field di form." },
  { name: "control", type: "Control<T>", note: "Dari useForm. Jika diisi, nilai disimpan di React Hook Form; value dan defaultValue diabaikan." },
  { name: "value", type: "string", note: "Nilai terkontrol, dipakai bersama onChange." },
  { name: "defaultValue", type: "string", defaultValue: '""', note: "Nilai awal untuk mode tidak terkontrol." },
  { name: "onChange", type: "(value, strength) => void", note: "Dipanggil setiap nilai berubah, sekaligus membawa hasil penilaiannya." },
  { name: "rules", type: "PasswordRule[]", defaultValue: "createPasswordRules()", note: "Syarat yang dinilai dan ditampilkan." },
  { name: "levels", type: "PasswordStrengthLevel[]", defaultValue: "Lemah, Sedang, Kuat, Sangat kuat", note: "Label dan warna, dari terlemah ke terkuat. Jumlahnya menentukan jumlah batang meter." },
  { name: "showMeter", type: "boolean", defaultValue: "true", note: "Tampilkan meter kekuatan." },
  { name: "showRules", type: "boolean", defaultValue: "true", note: "Tampilkan daftar syarat." },
  { name: "labels", type: "{ meter?, passed?, failed? }", defaultValue: "Bahasa Indonesia", note: "Teks untuk pembaca layar. Ganti jika aplikasi memakai bahasa lain." },
  { name: "defaultVisible", type: "boolean", defaultValue: "false", note: "Password langsung terlihat saat pertama tampil." },
  { name: "visible, onVisibleChange", type: "boolean, (visible) => void", note: "Kontrol tampil/sembunyi dari luar komponen." },
  { name: "visibilityIcon", type: "{ on, off }", defaultValue: "ikon mata", note: "Ganti ikon tombol tampil/sembunyi." },
  { name: "lainnya", type: "InputProps", note: "Semua props Input Chakra, mis. placeholder, disabled, size, variant, dan onBlur." },
];

const RULE_OPTION_ROWS: DocPropsRow[] = [
  { name: "minLength", type: "number", defaultValue: "8", note: "Jumlah karakter minimal. Isi 0 untuk menghapus syarat ini." },
  { name: "uppercase", type: "boolean", defaultValue: "true", note: "Wajib ada huruf besar." },
  { name: "lowercase", type: "boolean", defaultValue: "true", note: "Wajib ada huruf kecil." },
  { name: "number", type: "boolean", defaultValue: "true", note: "Wajib ada angka." },
  { name: "symbol", type: "boolean", defaultValue: "true", note: "Wajib ada simbol. Spasi tidak dihitung." },
];

const RULE_ROWS: DocPropsRow[] = [
  { name: "id", type: "string", defaultValue: "wajib diisi", note: "Harus unik di dalam satu daftar." },
  { name: "label", type: "string", defaultValue: "wajib diisi", note: "Teks yang tampil di daftar syarat." },
  { name: "test", type: "(value: string) => boolean", defaultValue: "wajib diisi", note: "Mengembalikan true jika syarat terpenuhi." },
  { name: "isRequired", type: "boolean", defaultValue: "false", note: "Selama belum terpenuhi, kekuatan tertahan di level 1. Aktif untuk minLength." },
];

const DocInputPasswordStrengthInput = () => {
  const [password, setPassword] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const strength = getPasswordStrength(password);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { password: "" } });

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BasePasswordStrengthInput</code> untuk membuat atau mengganti password. Meter dan daftar syarat
            berubah selama mengetik. Label dan pesan error ditampilkan lewat <code>UIFormField</code>.
          </>
        }
        code={`import { BasePasswordStrengthInput } from "@/components/shared/atoms/BasePasswordStrengthInput";
import { getPasswordStrength } from "@/components/shared/atoms/BasePasswordStrengthInput/utils";

const [password, setPassword] = useState("");
const strength = getPasswordStrength(password);

<UIFormField label="Password baru" isRequired>
  <BasePasswordStrengthInput name="password" value={password} onChange={setPassword} />
</UIFormField>`}
      >
        <div className="max-w-md">
          <UIFormField label="Password baru" isRequired>
            <BasePasswordStrengthInput name="password-basic" value={password} onChange={setPassword} />
          </UIFormField>
          <Text fontSize="sm" color="fg.muted">
            level: {strength.level} dari 4, isValid: {String(strength.isValid)}
          </Text>
        </div>
      </DocExample>

      <DocExample
        title="2. React Hook Form dan zod"
        description={
          <>
            Isi <code>control</code> supaya nilainya disimpan di form. Pakai <code>getPasswordStrength</code> di skema
            zod, jadi syarat yang dilihat user sama dengan yang divalidasi.
          </>
        }
        code={`const formSchema = z.object({
  password: z
    .string()
    .refine((value) => getPasswordStrength(value).isValid, "Password belum memenuhi semua syarat"),
});

const { control, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(formSchema),
  defaultValues: { password: "" },
});

<UIFormField label="Password baru" isRequired error={errors.password?.message}>
  <BasePasswordStrengthInput name="password" control={control} />
</UIFormField>`}
      >
        <form className="max-w-md" onSubmit={handleSubmit(() => setIsSaved(true))}>
          <UIFormField label="Password baru" isRequired error={errors.password?.message}>
            <BasePasswordStrengthInput name="password" control={control} onChange={() => setIsSaved(false)} />
          </UIFormField>
          <Stack direction="row" align="center" gap={2}>
            <Button type="submit" colorPalette="primary">
              Simpan
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setIsSaved(false);
              }}
            >
              Reset
            </Button>
            {isSaved && <Text fontSize="sm">Password valid</Text>}
          </Stack>
        </form>
      </DocExample>

      <DocExample
        title="3. Mengatur syarat"
        description={
          <>
            <code>createPasswordRules</code> membuat syarat bawaan yang bisa diubah atau dimatikan. Tambahkan syarat
            sendiri lewat spread. Coba ketik <code>Password12345</code>: kekuatannya tertahan di level 1.
          </>
        }
        code={`import { createPasswordRules } from "@/components/shared/atoms/BasePasswordStrengthInput/utils";

// Definisikan di luar komponen, lalu pakai juga di zod: getPasswordStrength(value, { rules: RULES })
const RULES = [
  ...createPasswordRules({ minLength: 12, symbol: false }),
  {
    id: "notCommon",
    label: "Tidak memuat kata umum (password, admin, qwerty)",
    test: (value: string) => value !== "" && !/password|admin|qwerty/i.test(value),
    isRequired: true,
  },
];

<BasePasswordStrengthInput name="password" rules={RULES} />`}
      >
        <div className="max-w-md">
          <UIFormField label="Password admin">
            <BasePasswordStrengthInput name="password-rules" rules={CUSTOM_RULES} />
          </UIFormField>
        </div>
      </DocExample>

      <DocExample
        title="4. Level dan tampilan"
        description={
          <>
            <code>levels</code> mengatur label, warna, dan jumlah batang. <code>showMeter</code> dan{" "}
            <code>showRules</code> menyembunyikan salah satu bagian.
          </>
        }
        code={`<BasePasswordStrengthInput
  name="password"
  showRules={false}
  levels={[
    { label: "Weak", colorPalette: "red" },
    { label: "Good", colorPalette: "orange" },
    { label: "Strong", colorPalette: "green" },
  ]}
  labels={{ meter: "Password strength" }}
/>

<BasePasswordStrengthInput name="password" showMeter={false} />
<BasePasswordStrengthInput name="password" disabled showRules={false} />`}
      >
        <div className="max-w-md">
          <UIFormField label="Tiga level, tanpa daftar syarat">
            <BasePasswordStrengthInput
              name="password-levels"
              defaultValue="Rahasia1"
              showRules={false}
              levels={[
                { label: "Weak", colorPalette: "red" },
                { label: "Good", colorPalette: "orange" },
                { label: "Strong", colorPalette: "green" },
              ]}
              labels={{ meter: "Password strength" }}
            />
          </UIFormField>
          <UIFormField label="Tanpa meter">
            <BasePasswordStrengthInput name="password-no-meter" defaultValue="Rahasia1" showMeter={false} />
          </UIFormField>
          <UIFormField label="Disabled">
            <BasePasswordStrengthInput name="password-disabled" defaultValue="Rahasia1" showRules={false} disabled />
          </UIFormField>
        </div>
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props komponen, opsi createPasswordRules, dan isi satu PasswordRule."
        code={`createPasswordRules(options?: PasswordRuleOptions): PasswordRule[];

getPasswordStrength(
  value: string,
  options?: { rules?: PasswordRule[]; maxLevel?: number } // default: syarat bawaan, 4
): {
  level: number;    // 0 jika kosong, 1 terlemah, maxLevel jika semua syarat terpenuhi
  isValid: boolean; // true jika semua syarat terpenuhi
  rules: { id: string; label: string; isPassed: boolean }[];
};`}
      >
        <DocPropsTable caption="Props BasePasswordStrengthInput" rows={PROPS_ROWS} />
        <DocPropsTable caption="Opsi createPasswordRules" rows={RULE_OPTION_ROWS} />
        <DocPropsTable caption="PasswordRule" rows={RULE_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Level dihitung dari porsi syarat yang terpenuhi. Level tertinggi hanya tercapai jika semuanya terpenuhi.</li>
          <li>
            Penilaian hanya berdasarkan syarat, bukan daftar password bocor. Password seperti <code>Password1!</code>{" "}
            tetap dinilai sangat kuat dengan syarat bawaan, jadi tambahkan syarat sendiri jika perlu.
          </li>
          <li>Validasi di server tetap wajib. Untuk halaman login, pakai BasePasswordInput.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputPasswordStrengthInput;
