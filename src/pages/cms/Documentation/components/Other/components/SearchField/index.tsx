import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import UISearchField from "@/components/shared/molecules/UISearchField";

const usageSnippet = `import UISearchField from "@/components/shared/molecules/UISearchField";

const [keyword, setKeyword] = useState("");

<UISearchField
  placeholder="Cari pengguna..."
  debounceMs={300}
  onSearch={(value) => fetchUsers(value)}
/>`;

const DocOtherSearchField = () => {
  const [searched, setSearched] = useState("");
  const [controlled, setControlled] = useState("");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Dengan debounce dan tombol hapus</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="max-w-md">
            <UISearchField placeholder="Cari pengguna..." onSearch={setSearched} />
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Kata kunci yang dicari (setelah 300 ms berhenti mengetik): <code>{searched || "(kosong)"}</code>
          </p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Terkontrol</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="max-w-md">
            <UISearchField value={controlled} onSearch={setControlled} placeholder="Cari produk..." />
          </div>
          <p className="mt-3 text-sm text-gray-500">Nilai terkontrol: <code>{controlled || "(kosong)"}</code></p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>onSearch(value)</code>: dipanggil setelah jeda <code>debounceMs</code>, dan dengan "" saat dihapus.</li>
            <li><code>value</code> / <code>defaultValue</code>, <code>onClear</code>, <code>placeholder</code>, <code>width</code>, <code>disabled</code>.</li>
            <li>Tekan Escape untuk menghapus isi pencarian.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocOtherSearchField;
