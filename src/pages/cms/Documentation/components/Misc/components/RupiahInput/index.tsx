import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";

const usageSnippet = `import BaseRupiahInput, { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";

const [salary, setSalary] = useState<number | null>(null);

<BaseRupiahInput label="Gaji pokok" value={salary} onChange={setSalary} min={1000000} required />

formatRupiah(1500000); // "Rp 1.500.000"`;

const DocMiscRupiahInput = () => {
  const [salary, setSalary] = useState<number | null>(7500000);

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Terkontrol dengan batas minimum</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:max-w-md">
            <BaseRupiahInput
              label="Gaji pokok"
              value={salary}
              onChange={setSalary}
              min={1000000}
              required
              helperText="Minimal Rp 1.000.000"
            />
            <p className="text-sm text-gray-500">
              Nilai tersimpan (angka): <code>{salary ?? "null"}</code>
            </p>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Batas maksimum, default, dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <BaseRupiahInput label="Tunjangan (max)" defaultValue={2000000} max={1000000} />
            <BaseRupiahInput label="Bonus" defaultValue={500000} />
            <BaseRupiahInput label="Potongan (disabled)" defaultValue={150000} disabled />
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-sm"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li>Format "Rp 1.500.000" sambil mengetik. Nilai yang dikirim ke <code>onChange</code> berupa angka bulat, atau <code>null</code> jika kosong.</li>
            <li><code>min</code> dan <code>max</code> memberi pesan error setelah field ditinggalkan. Nilai tidak dipotong otomatis.</li>
            <li>Helper <code>formatRupiah</code> dan <code>parseRupiah</code> untuk menampilkan angka di tempat lain.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscRupiahInput;
