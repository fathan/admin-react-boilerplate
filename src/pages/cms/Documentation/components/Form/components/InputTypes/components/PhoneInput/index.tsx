import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputPhoneInput = () => {
  const [phone, setPhone] = useState("+6281234567890");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol, E.164)"
        description={
          <>
            <code>BasePhoneInput</code> menampilkan awalan <code>+62</code> yang tetap. Nilai yang disimpan selalu
            format E.164, mis. <code>+6281234567890</code>.
          </>
        }
        code={`import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";

const [phone, setPhone] = useState("");

<BasePhoneInput label="Nomor HP" value={phone} onChange={setPhone} required />
// phone -> "+6281234567890"`}
      >
        <Stack gap={3} maxW="md">
          <BasePhoneInput label="Nomor HP" value={phone} onChange={setPhone} required helperText="Awalan +62 otomatis" />
          <Text fontSize="sm" color="fg.muted">
            Nilai tersimpan: <code>{phone || "(kosong)"}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Format yang diterima"
        description={
          <>
            Pengguna boleh mengetik <code>0812...</code> atau <code>+62812...</code>. Keduanya disimpan sebagai{" "}
            <code>+62812...</code>.
          </>
        }
        code={`// Semua ini menghasilkan "+6281234567890"
"081234567890"
"+6281234567890"
"0812 3456 7890"`}
      >
        <Text fontSize="sm" color="fg.muted">
          Awalan 0 dan +62 dihapus otomatis, hanya angka nasional yang disimpan.
        </Text>
      </DocExample>

      <DocExample
        title="3. Nilai awal dan disabled"
        description="Gunakan defaultValue untuk nilai awal yang tidak dikontrol, atau disabled untuk menampilkan saja."
        code={`<BasePhoneInput label="Nomor darurat" defaultValue="+6287654321098" />
<BasePhoneInput label="Nomor kantor" defaultValue="+6281111222333" disabled />`}
      >
        <Stack gap={4} maxW="md">
          <BasePhoneInput label="Nomor darurat" defaultValue="+6287654321098" />
          <BasePhoneInput label="Nomor kantor (disabled)" defaultValue="+6281111222333" disabled />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Validasi"
        description={
          <>
            Nomor seluler Indonesia harus diawali <code>8</code> dengan 9 sampai 12 digit. Pesan error muncul setelah
            field ditinggalkan.
          </>
        }
        code={`// Validasi di luar komponen
isValidIdPhone("81234567890"); // true
isValidIdPhone("0812");        // false`}
      >
        <BasePhoneInput label="Nomor wajib" required />
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props BasePhoneInput."
        code={`interface BasePhoneInputProps {
  value?: string;                  // E.164, mis. "+6281234567890"
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>onChange</code> menerima nilai E.164. Kosong tetap kosong.</li>
          <li>Helper tambahan: <code>toE164</code>, <code>toNationalPhone</code>, dan <code>isValidIdPhone</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputPhoneInput;
