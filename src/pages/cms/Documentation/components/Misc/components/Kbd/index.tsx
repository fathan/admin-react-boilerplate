import { Card, Stack } from "@chakra-ui/react";

import BaseKbd from "@/components/shared/atoms/BaseKbd";

const usageSnippet = `import BaseKbd from "@/components/shared/atoms/BaseKbd";

<BaseKbd keys="Ctrl+B" />`;

const DocMiscKbd = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Kombinasi tombol</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3"><BaseKbd keys="Ctrl+B" /><span className="text-sm">Tebal</span></div>
            <div className="flex items-center gap-3"><BaseKbd keys="Ctrl+Shift+Z" /><span className="text-sm">Redo</span></div>
            <div className="flex items-center gap-3"><BaseKbd keys="Esc" /><span className="text-sm">Tutup dialog</span></div>
            <div className="flex items-center gap-3"><BaseKbd keys="Ctrl+Plus" /><span className="text-sm">Ctrl dan tombol +</span></div>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Ukuran</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex items-center gap-4">
            <BaseKbd keys="Ctrl+K" size="sm" />
            <BaseKbd keys="Ctrl+K" size="md" />
            <BaseKbd keys="Ctrl+K" size="lg" />
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>keys</code> (string, wajib): pisahkan tiap tombol dengan "+". Tulis "Plus" untuk tombol plus itu sendiri.</li>
            <li><code>size</code> ("sm" | "md" | "lg", default "sm").</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscKbd;
