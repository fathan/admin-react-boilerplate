import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";

import { AppDrawer } from "@/components/shared/organisms/AppDrawer";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocOtherDrawer = () => {
  const [openSmall, setOpenSmall] = useState(false);
  const [openLarge, setOpenLarge] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const footer = (close: () => void) => (
    <>
      <Button variant="ghost" onClick={close}>
        Batal
      </Button>
      <Button colorPalette="red" onClick={close}>
        Hapus
      </Button>
    </>
  );

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppDrawer</code> adalah panel yang meluncur dari tepi layar. Cocok untuk form singkat atau detail tanpa
            meninggalkan halaman.
          </>
        }
        code={`import { AppDrawer } from "@/components/shared/organisms/AppDrawer";

const [open, setOpen] = useState(false);

<AppDrawer
  open={open}
  onOpenChange={setOpen}
  title="Hapus item"
  footer={<Button colorPalette="red">Hapus</Button>}
>
  Yakin ingin menghapus item ini?
</AppDrawer>`}
      >
        <Button colorPalette="primary" onClick={() => setOpenSmall(true)}>
          Buka drawer
        </Button>
        <AppDrawer
          open={openSmall}
          onOpenChange={setOpenSmall}
          size="sm"
          title="Hapus item"
          footer={footer(() => setOpenSmall(false))}
        >
          Yakin ingin menghapus item ini?
        </AppDrawer>
      </DocExample>

      <DocExample
        title="2. Ukuran"
        description={
          <>
            <code>size</code> bisa <code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code>, <code>xl</code>,
            atau <code>full</code>.
          </>
        }
        code={`<AppDrawer size="xl" open={open} onOpenChange={setOpen} title="Detail">...</AppDrawer>`}
      >
        <Button variant="outline" onClick={() => setOpenLarge(true)}>
          Buka drawer besar
        </Button>
        <AppDrawer
          open={openLarge}
          onOpenChange={setOpenLarge}
          size="xl"
          title="Detail item"
          footer={footer(() => setOpenLarge(false))}
        >
          Drawer ukuran xl, cocok untuk detail yang lebih panjang.
        </AppDrawer>
      </DocExample>

      <DocExample
        title="3. Posisi"
        description={
          <>
            <code>placement</code> menentukan sisi tempat drawer muncul: <code>start</code>, <code>end</code>,{" "}
            <code>top</code>, atau <code>bottom</code>. Contoh ini muncul dari kanan.
          </>
        }
        code={`<AppDrawer placement="end" size="xl" open={open} onOpenChange={setOpen} title="Detail">...</AppDrawer>`}
      >
        <Button variant="outline" onClick={() => setOpenEnd(true)}>
          Buka dari kanan
        </Button>
        <AppDrawer
          open={openEnd}
          onOpenChange={setOpenEnd}
          placement="end"
          size="xl"
          title="Detail item"
          footer={footer(() => setOpenEnd(false))}
        >
          Drawer muncul dari sisi kanan layar.
        </AppDrawer>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props AppDrawer."
        code={`interface AppDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "full";
  placement?: "top" | "bottom" | "start" | "end";
  showCloseButton?: boolean;
  closeOnInteractOutside?: boolean;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>footer</code> cocok untuk tombol aksi yang tetap terlihat di bawah panel.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherDrawer;
