import { Button, Stack } from "@chakra-ui/react";

import UIPopover from "@/components/shared/molecules/UIPopover";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocOtherPopover = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIPopover</code> menampilkan keterangan tambahan di dekat elemen yang membukanya. Judul bersifat opsional.
          </>
        }
        code={`import UIPopover from "@/components/shared/molecules/UIPopover";

<UIPopover trigger={<Button variant="outline">Info</Button>} title="Tentang halaman ini">
  Popover menampilkan keterangan tambahan.
</UIPopover>`}
      >
        <UIPopover trigger={<Button variant="outline">Info</Button>} title="Tentang halaman ini">
          Popover menampilkan keterangan tambahan di dekat elemen yang membukanya.
        </UIPopover>
      </DocExample>

      <DocExample
        title="2. Posisi dan lebar"
        description={
          <>
            <code>placement</code> bisa <code>top</code>, <code>bottom</code>, <code>left</code>, atau <code>right</code>.{" "}
            <code>width</code> mengatur lebar kartu.
          </>
        }
        code={`<UIPopover trigger={<Button>Atas</Button>} placement="top" title="Atas">...</UIPopover>
<UIPopover trigger={<Button>Kanan</Button>} placement="right" width="56">...</UIPopover>`}
      >
        <Stack direction="row" gap={3} flexWrap="wrap">
          <UIPopover trigger={<Button colorPalette="primary">Posisi atas</Button>} placement="top" title="Atas">
            Popover ini muncul di atas trigger.
          </UIPopover>
          <UIPopover trigger={<Button variant="subtle">Tanpa judul</Button>} placement="right" width="56">
            Judul bersifat opsional.
          </UIPopover>
        </Stack>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIPopover."
        code={`interface UIPopoverProps {
  trigger: ReactNode;
  title?: ReactNode;
  children: ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  width?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Gunakan popover untuk keterangan singkat. Untuk isi yang panjang atau interaktif, pakai dialog.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherPopover;
