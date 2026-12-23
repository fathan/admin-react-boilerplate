import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseNikInput, { isValidNik } from "@/components/shared/atoms/BaseNikInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputNikInput = () => {
  const [nik, setNik] = useState("");

  const status = nik.length === 0 ? "kosong" : isValidNik(nik) ? "valid" : "belum valid";

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseNikInput</code> untuk Nomor Induk Kependudukan. Hanya angka yang diterima, dan panjangnya dibatasi
            16 digit.
          </>
        }
        code={`import BaseNikInput, { isValidNik } from "@/components/shared/atoms/BaseNikInput";

const [nik, setNik] = useState("");

<BaseNikInput label="NIK" value={nik} onChange={setNik} required />`}
      >
        <Stack gap={3} maxW="md">
          <BaseNikInput label="NIK" value={nik} onChange={setNik} required helperText="Sesuai KTP, 16 digit" />
          <Text fontSize="sm" color="fg.muted">
            Status: {status}
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Nilai awal dan disabled"
        description={
          <>
            Gunakan <code>defaultValue</code> untuk nilai awal yang tidak dikontrol, atau <code>disabled</code> untuk
            menampilkan saja.
          </>
        }
        code={`<BaseNikInput label="NIK" defaultValue="3201123456780001" />
<BaseNikInput label="NIK" defaultValue="3201123456780001" disabled />`}
      >
        <Stack gap={4} maxW="md">
          <BaseNikInput label="NIK (default)" defaultValue="3201123456780001" />
          <BaseNikInput label="NIK (disabled)" defaultValue="3201123456780001" disabled />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Validasi"
        description={
          <>
            Pesan error muncul setelah field ditinggalkan: wajib diisi jika <code>required</code>, atau jumlah digit
            belum 16. Coba kosongkan lalu keluar dari field, atau isi kurang dari 16 digit.
          </>
        }
        code={`// Validasi di luar komponen, mis. saat submit form
isValidNik("3201123456780001"); // true
isValidNik("12345");            // false`}
      >
        <Stack gap={2} maxW="md">
          <BaseNikInput label="NIK wajib" required />
          <Text fontSize="sm" color="fg.muted">
            Contoh: {isValidNik("3201123456780001") ? "3201123456780001 valid" : "tidak valid"}, {isValidNik("12345") ? "12345 valid" : "12345 tidak valid"}
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props BaseNikInput dan helper isValidNik."
        code={`interface BaseNikInputProps {
  value?: string;
  defaultValue?: string;           // default ""
  onChange?: (value: string) => void;
  label?: string;                  // default "NIK"
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;            // default "16 digit NIK"
}

isValidNik(value: string): boolean; // true jika tepat 16 digit`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Huruf dan simbol dibuang otomatis, dan input tidak bisa melebihi 16 digit.</li>
          <li>Keyboard angka muncul di perangkat seluler karena <code>inputMode="numeric"</code>.</li>
          <li>Pesan error muncul setelah field kehilangan fokus.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputNikInput;
