import { Card, Stack } from "@chakra-ui/react";

import BaseAvatarGroup from "@/components/shared/atoms/BaseAvatarGroup";

const team = [
  { name: "Andi Pratama" },
  { name: "Budi Santoso" },
  { name: "Citra Dewi" },
  { name: "Dimas Saputra" },
  { name: "Eka Putri" },
  { name: "Fajar Nugroho" },
];

const usageSnippet = `import BaseAvatarGroup from "@/components/shared/atoms/BaseAvatarGroup";

<BaseAvatarGroup users={[{ name: "Andi Pratama" }, { name: "Budi Santoso" }]} max={3} />`;

const DocMiscAvatarGroup = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Default (max 3)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseAvatarGroup users={team} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Max 5 dan ukuran</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={3}>
            <BaseAvatarGroup users={team} max={5} size="sm" />
            <BaseAvatarGroup users={team} max={5} size="lg" />
          </Stack>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>users</code>: daftar {"{ name, src? }"}.</li>
            <li><code>max</code> (default 3): sisanya ditampilkan sebagai "+N".</li>
            <li><code>size</code> ("sm" | "md" | "lg" | "xl", default "md").</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscAvatarGroup;
