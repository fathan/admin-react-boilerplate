import { Card, Stack } from "@chakra-ui/react";

import { BaseInputGroup } from "@/components/shared/atoms/BaseInputGroup";

const usageSnippet = `import { BaseInputGroup } from "@/components/shared/atoms/BaseInputGroup";

<BaseInputGroup name="price" startAddon="Rp" placeholder="0" />
<BaseInputGroup name="discount" endAddon="%" type="number" />
<BaseInputGroup name="site" startAddon="https://" endAddon=".com" />`;

const DocMiscInputGroup = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Addon kiri dan kanan</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:max-w-md">
            <BaseInputGroup name="price" startAddon="Rp" placeholder="0" />
            <BaseInputGroup name="discount" endAddon="%" type="number" placeholder="0" />
            <BaseInputGroup name="site" startAddon="https://" endAddon=".com" placeholder="nama-toko" />
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Addon ikon</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4 md:max-w-md">
            <BaseInputGroup
              name="search"
              startAddon={<span aria-hidden="true">🔍</span>}
              placeholder="Cari..."
            />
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
            <li><code>startAddon</code> dan <code>endAddon</code> menerima teks atau ikon.</li>
            <li>Addon hanya tampilan dan tidak bisa diklik atau difokuskan.</li>
            <li><code>registration</code> bisa diisi dari <code>register()</code> react-hook-form, sama seperti <code>BaseTextInput</code>.</li>
            <li><code>groupProps</code> untuk mengatur wrapper, misalnya lebar.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscInputGroup;
