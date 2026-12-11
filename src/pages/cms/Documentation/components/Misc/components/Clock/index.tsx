import { Card, Stack } from "@chakra-ui/react";

import BaseClock from "@/components/shared/atoms/BaseClock";

const usageSnippet = `import BaseClock from "@/components/shared/atoms/BaseClock";

<BaseClock />
<BaseClock format="HH:mm" showDate />`;

const DocMiscClock = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Default (HH:mm:ss)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseClock />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>HH:mm dengan tanggal</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseClock format="HH:mm" showDate />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>format</code>: "HH:mm:ss" (default) atau "HH:mm", format 24 jam.</li>
            <li><code>showDate</code>: menampilkan tanggal lengkap di atas jam (default false).</li>
            <li>Diperbarui tepat di awal setiap detik dan timer dibersihkan saat komponen unmount.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscClock;
