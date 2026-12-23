import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseRupiahInput, { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputRupiahInput = () => {
  const [salary, setSalary] = useState<number | null>(7500000);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseRupiahInput</code> menampilkan nominal dengan format <code>Rp 1.500.000</code> sambil mengetik.
            Nilai yang dikirim ke <code>onChange</code> berupa angka bulat, atau <code>null</code> jika kosong.
          </>
        }
        code={`import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";

const [salary, setSalary] = useState<number | null>(null);

<BaseRupiahInput label="Gaji pokok" value={salary} onChange={setSalary} />`}
      >
        <Stack gap={3} maxW="md">
          <BaseRupiahInput label="Gaji pokok" value={salary} onChange={setSalary} helperText="Ketik angka saja" />
          <Text fontSize="sm" color="fg.muted">
            Nilai tersimpan (angka): <code>{salary ?? "null"}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Batas minimum dan maksimum"
        description={
          <>
            <code>min</code> dan <code>max</code> menandai error setelah field ditinggalkan. Nilai tidak dipotong
            otomatis, jadi pengguna tetap bisa melihat angka yang dimasukkan.
          </>
        }
        code={`<BaseRupiahInput label="Gaji pokok" min={1000000} required />
<BaseRupiahInput label="Tunjangan" max={1000000} defaultValue={2000000} />`}
      >
        <Stack gap={4} maxW="md">
          <BaseRupiahInput label="Gaji pokok (min 1 juta)" min={1000000} required />
          <BaseRupiahInput label="Tunjangan (max 1 juta)" max={1000000} defaultValue={2000000} />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Nilai awal dan disabled"
        description="Gunakan defaultValue untuk nilai awal yang tidak dikontrol, atau disabled untuk menampilkan saja."
        code={`<BaseRupiahInput label="Bonus" defaultValue={500000} />
<BaseRupiahInput label="Potongan" defaultValue={150000} disabled />`}
      >
        <Stack gap={4} maxW="md">
          <BaseRupiahInput label="Bonus" defaultValue={500000} />
          <BaseRupiahInput label="Potongan (disabled)" defaultValue={150000} disabled />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Helper format"
        description={
          <>
            Gunakan <code>formatRupiah</code> dan <code>parseRupiah</code> untuk menampilkan angka di tempat lain,
            misalnya di tabel atau ringkasan.
          </>
        }
        code={`import { formatRupiah, parseRupiah } from "@/components/shared/atoms/BaseRupiahInput";

formatRupiah(1500000); // "Rp 1.500.000"
formatRupiah(null);    // ""
parseRupiah("1.500");  // 1500
parseRupiah("");       // null`}
      >
        <Text fontSize="sm">
          Contoh: <code>{formatRupiah(1500000)}</code>
        </Text>
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props BaseRupiahInput."
        code={`interface BaseRupiahInputProps {
  value?: number | null;
  defaultValue?: number | null;     // default null
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  label?: string;                   // default "Nominal"
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Hanya digit yang dipakai. Titik dan huruf yang diketik dibuang otomatis.</li>
          <li>Pesan error untuk <code>required</code>, <code>min</code>, dan <code>max</code> muncul setelah field ditinggalkan.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputRupiahInput;
