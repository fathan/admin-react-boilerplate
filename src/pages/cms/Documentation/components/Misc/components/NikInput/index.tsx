import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseNikInput, { isValidNik } from "@/components/shared/atoms/BaseNikInput";

const usageSnippet = `import BaseNikInput, { isValidNik } from "@/components/shared/atoms/BaseNikInput";

const [nik, setNik] = useState("");

<BaseNikInput label="NIK" value={nik} onChange={setNik} required />

isValidNik(nik); // true jika tepat 16 digit`;

const DocMiscNikInput = () => {
  const [nik, setNik] = useState("");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Terkontrol dan wajib diisi</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:max-w-md">
            <BaseNikInput
              label="NIK"
              value={nik}
              onChange={setNik}
              required
              helperText="Sesuai KTP, 16 digit"
            />
            <p className="text-sm text-gray-500">
              Status: {nik.length === 0 ? "kosong" : isValidNik(nik) ? "valid" : "belum valid"}
            </p>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Tidak terkontrol dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <BaseNikInput label="NIK (default)" defaultValue="3201123456780001" />
            <BaseNikInput label="NIK (disabled)" defaultValue="3201123456780001" disabled />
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
            <li>Hanya menerima angka. Huruf dan simbol dibuang otomatis, dan panjangnya dibatasi 16 karakter.</li>
            <li>Pesan error muncul setelah field ditinggalkan: wajib diisi, atau jumlah digit belum 16.</li>
            <li><code>value</code> / <code>defaultValue</code>, <code>onChange(value: string)</code>, <code>label</code>, <code>helperText</code>, <code>required</code>, <code>disabled</code>.</li>
            <li>Helper <code>isValidNik(value)</code> untuk validasi di form.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscNikInput;
