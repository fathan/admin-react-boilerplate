import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Archive, Trash } from "lucide-react";

import { toaster } from "@/components/ui/toaster";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { createColumns } from "@/types/createColumns";
import type { BulkAction } from "@/types/datatable.types";

interface Article {
  id: number;
  title: string;
  status: "published" | "archived" | "locked";
}

const ARTICLES: Article[] = Array.from({ length: 18 }, (_, index) => ({
  id: index + 1,
  title: `Artikel ${index + 1}`,
  status: index % 6 === 2 ? "locked" : "published",
}));

const columns = createColumns<Article>({
  id: { header: "ID", size: 60 },
  title: { header: "Title" },
  status: { header: "Status" },
});

const DocTableDatatableBulkAction = () => {
  const [articles, setArticles] = useState(ARTICLES);

  const bulkActions: BulkAction<Article>[] = [
    {
      label: "Archive",
      icon: <Archive />,
      onClick: (rows, clearSelection) => {
        const ids = rows.map(({ id }) => id);
        setArticles((prev) =>
          prev.map((article) => (ids.includes(article.id) ? { ...article, status: "archived" } : article))
        );
        toaster.create({ title: `${rows.length} articles archived`, type: "success" });
        clearSelection();
      },
    },
    {
      label: "Delete",
      icon: <Trash />,
      colorPalette: "red",
      onClick: (rows, clearSelection) => {
        const ids = rows.map(({ id }) => id);
        setArticles((prev) => prev.filter(({ id }) => !ids.includes(id)));
        toaster.create({ title: `${rows.length} articles deleted`, type: "success" });
        clearSelection();
      },
    },
  ];

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Isi <code>bulkActions</code>, lalu centang beberapa baris untuk menampilkan tombolnya. Baris dari halaman lain
            tetap terpilih. Artikel berstatus <code>locked</code> tidak bisa dicentang karena <code>isRowSelectable</code>.
          </>
        }
        code={`const bulkActions: BulkAction<Article>[] = [
  {
    label: "Delete",
    icon: <Trash />,
    colorPalette: "red",
    onClick: (rows, clearSelection) => deleteArticles(rows, { onSuccess: clearSelection }),
  },
];

<AppDataTable
  data={articles}
  columns={columns}
  rowKey="id"
  bulkActions={bulkActions}
  isRowSelectable={(article) => article.status !== "locked"}
  pagination
/>`}
      >
        <AppDataTable<Article>
          data={articles}
          columns={columns}
          rowKey="id"
          bulkActions={bulkActions}
          isRowSelectable={(article) => article.status !== "locked"}
          searchable
          pagination
          defaultPageSize={5}
          pageSizeOptions={[5, 10, 25]}
        />
      </DocExample>

      <DocExample
        title="2. Yang perlu diingat"
        description="Aksi massal mudah merusak banyak data sekaligus."
        code={`// Minta konfirmasi untuk aksi yang tidak bisa dibatalkan
{ label: "Delete", onClick: (rows, clearSelection) => openDeleteDialog(rows, clearSelection) }

// Kirim satu per satu jika backend belum punya endpoint massal
const failures = await runForEach(rows, (row) => articleService.remove(String(row.id)));`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Pilihan dikosongkan saat pencarian atau filter berubah, supaya baris yang tersembunyi tidak ikut kena.</li>
          <li>
            Panggil <code>clearSelection</code> setelah aksinya berhasil.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocTableDatatableBulkAction;
