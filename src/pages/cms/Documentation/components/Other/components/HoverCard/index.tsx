import { Button, Stack } from "@chakra-ui/react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import UIHoverCard from "@/components/shared/molecules/UIHoverCard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocOtherHoverCard = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIHoverCard</code> menampilkan ringkasan saat kursor berada di atas trigger. Isi kartu hanya dirender saat
            kartu terbuka.
          </>
        }
        code={`import UIHoverCard from "@/components/shared/molecules/UIHoverCard";

<UIHoverCard trigger={<Button variant="plain">Budi Santoso</Button>} placement="bottom">
  <p>Admin, Jakarta</p>
</UIHoverCard>`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Arahkan kursor ke nama user:{" "}
          <UIHoverCard trigger={<Button variant="plain" size="xs" px="1">Budi Santoso</Button>} placement="bottom">
            <div className="flex gap-3">
              <BaseAvatar name="Budi Santoso" size="md" />
              <div className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-gray-900 dark:text-gray-100">Budi Santoso</span>
                <span className="text-gray-600 dark:text-gray-400">Admin, Jakarta</span>
                <span className="text-gray-500 dark:text-gray-400">Bergabung sejak Jan 2025</span>
              </div>
            </div>
          </UIHoverCard>
        </p>
      </DocExample>

      <DocExample
        title="2. Posisi dan waktu tunda"
        description={
          <>
            <code>placement</code> bisa <code>top</code>, <code>bottom</code>, <code>left</code>, atau <code>right</code>.{" "}
            <code>openDelay</code> (default 300 ms) dan <code>closeDelay</code> (default 200 ms) mengatur kapan kartu muncul
            dan hilang.
          </>
        }
        code={`<UIHoverCard trigger={<Button>Atas</Button>} placement="top" openDelay={100}>
  Isi kartu
</UIHoverCard>`}
      >
        <Stack direction="row" gap={3}>
          <UIHoverCard trigger={<Button variant="outline" size="sm">Atas</Button>} placement="top" openDelay={100}>
            Muncul di atas, dengan jeda buka 100 ms.
          </UIHoverCard>
          <UIHoverCard trigger={<Button variant="outline" size="sm">Kanan</Button>} placement="right">
            Muncul di kanan trigger.
          </UIHoverCard>
        </Stack>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIHoverCard."
        code={`interface UIHoverCardProps {
  trigger: ReactNode;           // harus menerima ref
  children: ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  openDelay?: number;           // default 300
  closeDelay?: number;          // default 200
  width?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>trigger</code> harus berupa elemen yang menerima ref, seperti tombol atau span.</li>
          <li>Kartu hover tidak cocok untuk aksi penting, karena pengguna perangkat sentuh tidak bisa melakukan hover.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherHoverCard;
