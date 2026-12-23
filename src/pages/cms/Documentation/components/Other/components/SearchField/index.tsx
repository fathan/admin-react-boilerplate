import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import UISearchField from "@/components/shared/molecules/UISearchField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocOtherSearchField = () => {
  const [searched, setSearched] = useState("");
  const [controlled, setControlled] = useState("");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar dengan debounce"
        description={
          <>
            <code>onSearch</code> dipanggil setelah pengguna berhenti mengetik selama <code>debounceMs</code> (default 300
            ms). Tombol hapus atau tombol Escape mengosongkan isi pencarian.
          </>
        }
        code={`import UISearchField from "@/components/shared/molecules/UISearchField";

<UISearchField placeholder="Cari pengguna..." debounceMs={300} onSearch={(value) => fetchUsers(value)} />`}
      >
        <Stack gap={2} maxW="md">
          <UISearchField placeholder="Cari pengguna..." onSearch={setSearched} />
          <Text fontSize="sm" color="fg.muted">
            Kata kunci setelah jeda: <code>{searched || "(kosong)"}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Terkontrol"
        description={
          <>
            Isi <code>value</code> untuk mengendalikan isi kolom dari luar, misalnya saat ingin mengosongkannya dari tombol
            lain.
          </>
        }
        code={`const [keyword, setKeyword] = useState("");

<UISearchField value={keyword} onSearch={setKeyword} placeholder="Cari produk..." />`}
      >
        <Stack gap={2} maxW="md">
          <UISearchField value={controlled} onSearch={setControlled} placeholder="Cari produk..." />
          <Text fontSize="sm" color="fg.muted">
            Nilai terkontrol: <code>{controlled || "(kosong)"}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UISearchField."
        code={`interface UISearchFieldProps {
  value?: string;
  defaultValue?: string;
  onSearch: (value: string) => void;   // dipanggil setelah debounce, dan dengan "" saat dihapus
  debounceMs?: number;                 // default 300
  placeholder?: string;
  disabled?: boolean;
  width?: string | number;
  onClear?: () => void;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>onClear</code> dipanggil saat isi dihapus, baik lewat tombol hapus maupun Escape.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherSearchField;
