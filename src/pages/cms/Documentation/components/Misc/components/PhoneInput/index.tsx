import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";

const usageSnippet = `import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";

const [phone, setPhone] = useState("");

<BasePhoneInput label="Nomor HP" value={phone} onChange={setPhone} required />
// phone -> "+6281234567890"`;

const DocMiscPhoneInput = () => {
  const [phone, setPhone] = useState("+6281234567890");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Terkontrol (format E.164)</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:max-w-md">
            <BasePhoneInput label="Nomor HP" value={phone} onChange={setPhone} required helperText="Awalan +62 otomatis" />
            <p className="text-sm text-gray-500">
              Nilai tersimpan: <code>{phone || "(kosong)"}</code>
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
            <BasePhoneInput label="Nomor darurat" defaultValue="+6287654321098" />
            <BasePhoneInput label="Nomor kantor (disabled)" defaultValue="+6281111222333" disabled />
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
            <li>Awalan <code>+62</code> ditampilkan tetap. Pengguna boleh mengetik "0812..." atau "+62812...", keduanya disimpan sebagai "+62812...".</li>
            <li>Validasi: nomor seluler diawali 8 dengan 9–12 digit. Pesan error muncul setelah field ditinggalkan.</li>
            <li><code>value</code> / <code>defaultValue</code> (E.164), <code>onChange(value: string)</code>, <code>label</code>, <code>helperText</code>, <code>required</code>, <code>disabled</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscPhoneInput;
