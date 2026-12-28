import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { BaseOtpInput } from "@/components/shared/atoms/BaseOtpInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const formSchema = z.object({ otp: z.string().length(6, "Masukkan 6 digit kode OTP") });

const PROPS_ROWS: DocPropsRow[] = [
  { name: "name", type: "string", defaultValue: "wajib diisi", note: "Nama field. Dengan control, harus sama dengan nama field di form." },
  { name: "control", type: "Control<T>", note: "Dari useForm. Jika diisi, nilai disimpan di React Hook Form; value dan defaultValue diabaikan." },
  { name: "length", type: "number", defaultValue: "6", note: "Jumlah kotak." },
  { name: "value", type: "string", note: "Nilai terkontrol, dipakai bersama onChange." },
  { name: "defaultValue", type: "string", defaultValue: '""', note: "Nilai awal untuk mode tidak terkontrol." },
  { name: "onChange", type: "(value: string) => void", note: "Dipanggil setiap kode berubah." },
  { name: "onComplete", type: "(value: string) => void", note: "Dipanggil saat semua kotak terisi. Cocok untuk verifikasi otomatis." },
  { name: "type", type: '"numeric" | "alphanumeric" | "alphabetic"', defaultValue: '"numeric"', note: "Karakter yang diterima. Keyboard ponsel ikut menyesuaikan." },
  { name: "mask", type: "boolean", defaultValue: "false", note: "Sembunyikan isi kotak seperti password, mis. untuk PIN." },
  { name: "groupSize", type: "number", note: "Jumlah kotak per kelompok, mis. 3 untuk 123-456." },
  { name: "separator", type: "ReactNode", defaultValue: '"-"', note: "Pemisah antar kelompok." },
  { name: "attached", type: "boolean", defaultValue: "false", note: "Kotak menempel tanpa jarak." },
  { name: "size", type: '"2xs" sampai "2xl"', defaultValue: '"md"', note: "Ukuran kotak." },
  { name: "variant", type: '"outline" | "subtle" | "flushed"', defaultValue: '"outline"', note: "Gaya kotak." },
  { name: "placeholder", type: "string", defaultValue: '""', note: "Karakter di kotak yang masih kosong." },
  { name: "autoFocus", type: "boolean", defaultValue: "false", note: "Fokus ke kotak pertama saat tampil." },
  { name: "otp", type: "boolean", defaultValue: "true", note: "Aktifkan isi otomatis kode SMS di ponsel." },
  { name: "lainnya", type: "PinInput.RootProps", note: "Props PinInput Chakra lain, mis. disabled, readOnly, invalid, dan pattern." },
];

const DocInputOtpInput = () => {
  const [code, setCode] = useState("");
  const [completedCode, setCompletedCode] = useState("");
  const [verifiedCode, setVerifiedCode] = useState("");

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { otp: "" } });

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseOtpInput</code> menerima kode satu karakter per kotak. Nilainya satu string, dan kode bisa ditempel
            sekaligus.
          </>
        }
        code={`import { BaseOtpInput } from "@/components/shared/atoms/BaseOtpInput";

const [code, setCode] = useState("");

<UIFormField label="Kode OTP">
  <BaseOtpInput name="otp" value={code} onChange={setCode} onComplete={verifyCode} />
</UIFormField>`}
      >
        <div>
          <UIFormField label="Kode OTP">
            <BaseOtpInput name="otp-basic" value={code} onChange={setCode} onComplete={setCompletedCode} />
          </UIFormField>
          <Text fontSize="sm" color="fg.muted">
            onChange: {code || "-"}, onComplete: {completedCode || "-"}
          </Text>
        </div>
      </DocExample>

      <DocExample
        title="2. React Hook Form dan zod"
        description={
          <>
            Isi <code>control</code> supaya kode disimpan di form. Jika validasi gagal, fokus pindah ke kotak pertama.
          </>
        }
        code={`const formSchema = z.object({ otp: z.string().length(6, "Masukkan 6 digit kode OTP") });

const { control, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(formSchema),
  defaultValues: { otp: "" },
});

<UIFormField label="Kode OTP" isRequired error={errors.otp?.message}>
  <BaseOtpInput name="otp" control={control} />
</UIFormField>`}
      >
        <form onSubmit={handleSubmit(({ otp }) => setVerifiedCode(otp))}>
          <UIFormField label="Kode OTP" isRequired error={errors.otp?.message}>
            <BaseOtpInput name="otp" control={control} />
          </UIFormField>
          <Stack direction="row" align="center" gap={2}>
            <Button type="submit" colorPalette="primary">
              Verifikasi
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setVerifiedCode("");
              }}
            >
              Reset
            </Button>
            {verifiedCode && <Text fontSize="sm">Terkirim: {verifiedCode}</Text>}
          </Stack>
        </form>
      </DocExample>

      <DocExample
        title="3. Panjang, kelompok, dan jenis karakter"
        description={
          <>
            <code>length</code> mengatur jumlah kotak, <code>groupSize</code> membaginya menjadi kelompok,{" "}
            <code>type</code> menentukan karakter yang diterima, dan <code>mask</code> menyembunyikan isinya.
          </>
        }
        code={`<BaseOtpInput name="otp" groupSize={3} />
<BaseOtpInput name="voucher" type="alphanumeric" length={8} groupSize={4} />
<BaseOtpInput name="pin" length={4} mask />`}
      >
        <div>
          <UIFormField label="Kelompok 3-3">
            <BaseOtpInput name="otp-group" groupSize={3} />
          </UIFormField>
          <UIFormField label="Kode voucher (huruf dan angka)">
            <BaseOtpInput name="voucher" type="alphanumeric" length={8} groupSize={4} size="sm" />
          </UIFormField>
          <UIFormField label="PIN (tersembunyi)">
            <BaseOtpInput name="pin" length={4} mask />
          </UIFormField>
        </div>
      </DocExample>

      <DocExample
        title="4. Tampilan dan status"
        description={
          <>
            Atur <code>variant</code>, <code>size</code>, <code>attached</code>, dan <code>disabled</code>.
          </>
        }
        code={`<BaseOtpInput name="otp" attached />
<BaseOtpInput name="otp" variant="subtle" size="lg" length={4} />
<BaseOtpInput name="otp" variant="flushed" length={4} placeholder="0" />
<BaseOtpInput name="otp" defaultValue="123456" disabled />`}
      >
        <div>
          <UIFormField label="Attached">
            <BaseOtpInput name="otp-attached" attached />
          </UIFormField>
          <UIFormField label="Subtle, lg">
            <BaseOtpInput name="otp-subtle" variant="subtle" size="lg" length={4} />
          </UIFormField>
          <UIFormField label="Flushed dengan placeholder">
            <BaseOtpInput name="otp-flushed" variant="flushed" length={4} placeholder="0" />
          </UIFormField>
          <UIFormField label="Disabled">
            <BaseOtpInput name="otp-disabled" defaultValue="123456" disabled />
          </UIFormField>
        </div>
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props BaseOtpInput."
        code={`// Verifikasi otomatis setelah kode lengkap
<BaseOtpInput name="otp" autoFocus onComplete={(code) => verify({ code })} />`}
      >
        <DocPropsTable caption="Props BaseOtpInput" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Panah kiri/kanan berpindah kotak, dan Backspace menghapus isi kotak.</li>
          <li>Kode selalu berupa string, jadi angka nol di depan tidak hilang.</li>
          <li>Batas percobaan dan masa berlaku kode tetap harus dicek di server.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputOtpInput;
