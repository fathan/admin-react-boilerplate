import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Controller, useForm } from "react-hook-form";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseNpwpInput, { type NpwpChangeDetails } from "@/components/shared/atoms/BaseNpwpInput";
import {
  formatNpwp,
  getNpwpError,
  getNpwpKind,
  isValidNpwp,
  toNpwp16,
} from "@/components/shared/atoms/BaseNpwpInput/utils";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS_ROWS: DocPropsRow[] = [
  { name: "value / defaultValue", type: "string", note: "Nilai terkontrol atau nilai awal. Hanya digit; pemisah dari data lama dibuang." },
  { name: "onChange", type: "(value, details) => void", note: "Menerima digit saja, plus formatted, kind, dan isValid." },
  { name: "onBlur", type: "(event) => void", note: "Diteruskan, untuk React Hook Form." },
  { name: "format", type: '"npwp16" | "npwp15" | "auto" | "nitku"', defaultValue: '"npwp16"', note: "Nomor yang diterima: 16 digit, 15 digit lama, 15 atau 16, atau NITKU 22 digit." },
  { name: "mask", type: "boolean", defaultValue: "true", note: "Tampilkan pemisah sambil mengetik." },
  { name: "validateChecksum", type: "boolean", defaultValue: "false", note: "Periksa digit ke-9 NPWP lama dengan Luhn. Bukan aturan resmi DJP." },
  { name: "showKind", type: "boolean", defaultValue: "false", note: "Tampilkan jenis nomor saat valid, mis. NPWP dari NIK." },
  { name: "errorText", type: "string", note: "Pesan error dari luar, mis. server atau React Hook Form. Selalu tampil." },
  { name: "label", type: "string", defaultValue: '"NPWP" / "NITKU"', note: "Label field." },
  { name: "helperText", type: "string", note: "Teks bantuan saat tidak ada error." },
  { name: "required / disabled / readOnly", type: "boolean", defaultValue: "false", note: "Status field." },
  { name: "name / id / placeholder", type: "string", note: "Atribut input. Placeholder default mengikuti format." },
  { name: "ref", type: "Ref<HTMLInputElement>", note: "Diteruskan ke input, mis. agar React Hook Form bisa fokus ke field yang error." },
];

const NPWP15 = "012345674901000";

interface CompanyForm {
  npwp: string;
}

/** Contoh dengan React Hook Form: validasi memakai getNpwpError yang sama dengan komponen. */
const HookFormExample = () => {
  const [submitted, setSubmitted] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<CompanyForm>({ defaultValues: { npwp: "" } });

  return (
    <form
      className="flex max-w-md flex-col items-start gap-3"
      onSubmit={(event) => void handleSubmit(({ npwp }) => setSubmitted(npwp))(event)}
      noValidate
    >
      <Controller
        name="npwp"
        control={control}
        rules={{ validate: (value) => getNpwpError(value, { required: true }) ?? true }}
        render={({ field, fieldState }) => (
          <BaseNpwpInput
            ref={field.ref}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            errorText={fieldState.error?.message}
            label="NPWP Perusahaan"
            required
          />
        )}
      />
      <BaseButton type="submit" size="sm">
        Simpan
      </BaseButton>
      {submitted && (
        <p className="text-sm">
          Terkirim ke API: <code>{submitted}</code>
        </p>
      )}
    </form>
  );
};

const DocInputNpwpInput = () => {
  const [npwp, setNpwp] = useState("");
  const [details, setDetails] = useState<NpwpChangeDetails | null>(null);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseNpwpInput</code> untuk NPWP 16 digit, format resmi sejak PMK 112/2022. Hanya angka yang diterima,
            pemisah muncul sambil mengetik, dan <code>onChange</code> mengirim digit saja ke form atau API.
          </>
        }
        code={`import BaseNpwpInput from "@/components/shared/atoms/BaseNpwpInput";

const [npwp, setNpwp] = useState("");

<BaseNpwpInput
  value={npwp}
  onChange={(digits, { formatted, kind, isValid }) => setNpwp(digits)}
  required
  showKind
/>`}
      >
        <Stack gap={3} maxW="md">
          <BaseNpwpInput
            value={npwp}
            onChange={(digits, info) => {
              setNpwp(digits);
              setDetails(info);
            }}
            required
            showKind
          />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-gray-500 dark:text-gray-400">Nilai:</span>
            <code>{npwp || "(kosong)"}</code>
            {details && (
              <BaseBadge colorPalette={details.isValid ? "green" : "gray"}>
                {details.isValid ? "valid" : "belum lengkap"}
              </BaseBadge>
            )}
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Format nomor"
        description={
          <>
            <code>format</code> menentukan nomor yang diterima. <code>"npwp15"</code> untuk data lama berpola{" "}
            <code>99.999.999.9-999.999</code>, <code>"auto"</code> menerima 15 atau 16 digit, dan <code>"nitku"</code>{" "}
            untuk Nomor Identitas Tempat Kegiatan Usaha (NPWP pusat + 6 digit). <code>mask={"{false}"}</code>{" "}
            menampilkan angka tanpa pemisah.
          </>
        }
        code={`<BaseNpwpInput format="npwp16" />  // 3201 1234 5678 0001
<BaseNpwpInput format="npwp15" />  // 01.234.567.4-901.000
<BaseNpwpInput format="auto" />    // 15 atau 16 digit
<BaseNpwpInput format="nitku" />   // 0012 3456 7490 1000 000001
<BaseNpwpInput mask={false} />     // 3201123456780001`}
      >
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <BaseNpwpInput label="NPWP 16 digit" defaultValue="3201123456780001" showKind />
          <BaseNpwpInput label="NPWP 15 digit (lama)" format="npwp15" defaultValue={NPWP15} showKind />
          <BaseNpwpInput label="15 atau 16 digit" format="auto" helperText="Ketik 15 atau 16 digit" />
          <BaseNpwpInput format="nitku" defaultValue={`0${NPWP15}000001`} showKind />
          <BaseNpwpInput label="Tanpa pemisah" mask={false} defaultValue="3201123456780001" />
        </div>
      </DocExample>

      <DocExample
        title="3. Dari NPWP 15 digit ke 16 digit"
        description={
          <>
            Untuk badan, instansi pemerintah, dan WP bukan penduduk, NPWP 16 digit adalah NPWP lama dengan angka 0 di
            depan. Untuk orang pribadi penduduk, NPWP 16 digit adalah NIK. Jika NPWP 15 digit dimasukkan ke field 16
            digit, pesan error menawarkan tombol <b>Tambahkan 0 di depan</b>. Klik field di bawah lalu keluar.
          </>
        }
        code={`import { toNpwp16 } from "@/components/shared/atoms/BaseNpwpInput/utils";

toNpwp16("01.234.567.4-901.000"); // "0012345674901000"`}
      >
        <Stack gap={2} maxW="md">
          <BaseNpwpInput label="NPWP Perusahaan" defaultValue={NPWP15} />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <code>toNpwp16("01.234.567.4-901.000")</code> → <code>{toNpwp16("01.234.567.4-901.000")}</code>
          </p>
        </Stack>
      </DocExample>

      <DocExample
        title="4. Validasi"
        description={
          <>
            Pesan error muncul setelah field ditinggalkan: wajib diisi, jumlah digit, atau NPWP 15 digit di field 16
            digit. <code>validateChecksum</code> memeriksa digit ke-9 NPWP lama dengan algoritma Luhn; aturan ini
            dipakai pustaka pihak ketiga, bukan dokumen resmi DJP, jadi mati secara default. <code>errorText</code>{" "}
            menampilkan error dari luar, mis. dari server.
          </>
        }
        code={`<BaseNpwpInput required />
<BaseNpwpInput format="npwp15" validateChecksum />
<BaseNpwpInput errorText="NPWP sudah terdaftar" />`}
      >
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <BaseNpwpInput label="Wajib diisi" required helperText="Klik lalu keluar dari field" />
          <BaseNpwpInput
            label="Dengan checksum"
            format="npwp15"
            validateChecksum
            defaultValue="012345678901000"
            helperText="Digit ke-9 salah; klik lalu keluar"
          />
          <BaseNpwpInput label="Error dari server" defaultValue="3201123456780001" errorText="NPWP sudah terdaftar" />
          <BaseNpwpInput label="Hanya baca" defaultValue="3201123456780001" readOnly />
        </div>
      </DocExample>

      <DocExample
        title="5. Dengan React Hook Form"
        description={
          <>
            Pakai <code>Controller</code>, dan validasi dengan <code>getNpwpError</code> yang sama dengan komponen.{" "}
            <code>ref</code> diteruskan, jadi React Hook Form bisa fokus ke field yang error saat submit.
          </>
        }
        code={`import { getNpwpError } from "@/components/shared/atoms/BaseNpwpInput/utils";

<Controller
  name="npwp"
  control={control}
  rules={{ validate: (value) => getNpwpError(value, { required: true }) ?? true }}
  render={({ field, fieldState }) => (
    <BaseNpwpInput
      ref={field.ref}
      name={field.name}
      value={field.value}
      onChange={field.onChange}
      onBlur={field.onBlur}
      errorText={fieldState.error?.message}
      required
    />
  )}
/>

// Dengan zod:
z.string().superRefine((value, ctx) => {
  const message = getNpwpError(value, { required: true });
  if (message) ctx.addIssue({ code: "custom", message });
});`}
      >
        <HookFormExample />
      </DocExample>

      <DocExample
        title="6. Fungsi"
        description="Fungsi yang sama bisa dipakai di luar input, mis. untuk menampilkan NPWP di tabel atau memvalidasi impor Excel."
        code={`import { formatNpwp, getNpwpKind, isValidNpwp } from "@/components/shared/atoms/BaseNpwpInput/utils";

formatNpwp("3201123456780001");                   // "3201 1234 5678 0001"
formatNpwp("012345674901000", "npwp15");          // "01.234.567.4-901.000"
getNpwpKind("0012345674901000");                  // "npwp16-legacy"
isValidNpwp("012345674901000");                   // false (16 digit)
isValidNpwp("012345674901000", { format: "auto" }); // true`}
      >
        <ul className="space-y-1 font-mono text-xs">
          <li>{formatNpwp("3201123456780001")}</li>
          <li>{formatNpwp(NPWP15, "npwp15")}</li>
          <li>{getNpwpKind(`0${NPWP15}`)}</li>
          <li>{String(isValidNpwp(NPWP15))}</li>
          <li>{String(isValidNpwp(NPWP15, { format: "auto" }))}</li>
        </ul>
      </DocExample>

      <DocExample
        title="7. Parameter"
        description="Semua props BaseNpwpInput."
        code={`<BaseNpwpInput
  label="NPWP Perusahaan"
  format="npwp16"
  value={npwp}
  onChange={setNpwp}
  required
  showKind
/>`}
      >
        <DocPropsTable caption="Props BaseNpwpInput" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Huruf dan simbol dibuang otomatis; nomor bertitik yang ditempel tetap terbaca.</li>
          <li>Kursor tetap di tempatnya saat mengedit di tengah nomor, dan Backspace pada pemisah menghapus digitnya.</li>
          <li>Keyboard angka muncul di perangkat seluler karena inputMode="numeric".</li>
          <li>
            Validasi hanya memeriksa format. Keberadaan NPWP perlu dicek ke layanan DJP atau backend.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputNpwpInput;
