import { Button, Card, Stack } from "@chakra-ui/react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import UIHoverCard from "@/components/shared/molecules/UIHoverCard";

const usageSnippet = `import UIHoverCard from "@/components/shared/molecules/UIHoverCard";

<UIHoverCard trigger={<Button variant="link">Budi Santoso</Button>} placement="bottom">
  <p>Admin, Jakarta</p>
</UIHoverCard>`;

const DocOtherHoverCard = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Preview info user</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="text-sm text-gray-600">
            Arahkan kursor ke nama user untuk melihat ringkasan:{" "}
            <UIHoverCard
              trigger={<Button variant="plain" size="xs" px="1">Budi Santoso</Button>}
              placement="bottom"
            >
              <div className="flex gap-3">
                <BaseAvatar name="Budi Santoso" size="md" />
                <div className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold text-gray-900">Budi Santoso</span>
                  <span className="text-gray-600">Admin, Jakarta</span>
                  <span className="text-gray-500">Bergabung sejak Jan 2025</span>
                </div>
              </div>
            </UIHoverCard>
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
            <li><code>trigger</code>: elemen yang memicu kartu saat di-hover (harus menerima ref).</li>
            <li><code>children</code>: isi kartu. Konten hanya di-mount saat kartu terbuka.</li>
            <li><code>placement</code> ("top" | "bottom" | "left" | "right"), <code>openDelay</code> (300), <code>closeDelay</code> (200), <code>width</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocOtherHoverCard;
