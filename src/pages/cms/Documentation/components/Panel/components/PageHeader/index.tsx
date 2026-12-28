import { Button, Stack } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import UIPageHeader from "@/components/shared/molecules/UIPageHeader";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocPanelPageHeader = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIPageHeader</code> menampilkan judul dan deskripsi di bagian atas halaman.
          </>
        }
        code={`import UIPageHeader from "@/components/shared/molecules/UIPageHeader";

<UIPageHeader title="Pengguna" description="Kelola pengguna aplikasi." />`}
      >
        <UIPageHeader title="Pengguna" description="Kelola pengguna aplikasi." />
      </DocExample>

      <DocExample
        title="2. Dengan aksi"
        description={
          <>
            <code>actions</code> menampilkan tombol di sebelah kanan judul, misalnya ekspor atau tambah data.
          </>
        }
        code={`<UIPageHeader
  title="Artikel"
  description="Dengan tombol aksi di sebelah kanan."
  actions={
    <>
      <Button variant="outline">Ekspor</Button>
      <Button colorPalette="primary"><Plus size={16} /> Artikel baru</Button>
    </>
  }
/>`}
      >
        <UIPageHeader
          title="Artikel"
          description="Dengan tombol aksi di sebelah kanan."
          actions={
            <>
              <Button variant="outline">Ekspor</Button>
              <Button colorPalette="primary">
                <Plus size={16} /> Artikel baru
              </Button>
            </>
          }
        />
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIPageHeader."
        code={`interface UIPageHeaderProps {
  title: ReactNode;          // wajib
  description?: ReactNode;
  actions?: ReactNode;       // tombol di kanan
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>title</code> wajib diisi. Gunakan satu <code>UIPageHeader</code> di setiap halaman.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelPageHeader;
