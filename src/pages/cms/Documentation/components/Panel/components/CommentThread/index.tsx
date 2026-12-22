import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import AppCommentThread, {
  type CommentAuthor,
  type CommentData,
} from "@/components/shared/organisms/AppCommentThread";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "comments", type: "CommentData[]", note: "Komentar beserta replies satu tingkat." },
  { name: "currentUser", type: "CommentAuthor", note: "Pengguna yang login. Menentukan komentar yang bisa diedit dan dihapus." },
  { name: "onAdd", type: "(content, parentId?) => void | Promise", note: "Komentar baru atau balasan. Kosongkan untuk mode baca saja." },
  { name: "onEdit", type: "(id, content) => void | Promise", note: "Tanpa ini, tombol Edit tidak tampil." },
  { name: "onDelete", type: "(id) => void | Promise", note: "Dipanggil setelah pengguna mengonfirmasi." },
  { name: "canModify", type: "(comment) => boolean", defaultValue: "penulisnya sendiri", note: "Atur sendiri, mis. supaya admin bisa menghapus semua komentar." },
  { name: "title, emptyText", type: "string", note: "Judul dan teks saat belum ada komentar." },
];

const CURRENT_USER: CommentAuthor = { id: "rani", name: "Rani Kusuma" };

const MINUTE = 60_000;
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * MINUTE);

const createComments = (): CommentData[] => [
  {
    id: "1",
    author: { id: "dimas", name: "Dimas Pratama" },
    content: "Harga di halaman 2 masih memakai daftar bulan lalu. Bisa diperbarui sebelum dikirim ke klien?",
    createdAt: minutesAgo(180),
    replies: [
      { id: "2", author: CURRENT_USER, content: "Sudah aku ganti. Totalnya ikut berubah.", createdAt: minutesAgo(45), isEdited: true },
    ],
  },
  {
    id: "3",
    author: { id: "tika", name: "Tika Ramadhani" },
    content: "Lampiran kontrak sudah lengkap.",
    createdAt: minutesAgo(20),
  },
];

/** Ubah komentar di tingkat mana pun. Hasil `null` berarti dihapus. */
const updateComments = (
  comments: CommentData[],
  id: string,
  update: (comment: CommentData) => CommentData | null
): CommentData[] =>
  comments.flatMap((comment) => {
    const next = comment.id === id ? update(comment) : comment;
    if (!next) return [];
    return next.replies ? { ...next, replies: updateComments(next.replies, id, update) } : next;
  });

const InteractiveDemo = () => {
  const [comments, setComments] = useState(createComments);

  const handleAdd = (content: string, parentId?: string) => {
    const comment: CommentData = { id: crypto.randomUUID(), author: CURRENT_USER, content, createdAt: new Date() };
    setComments((current) =>
      parentId
        ? updateComments(current, parentId, (parent) => ({ ...parent, replies: [...(parent.replies ?? []), comment] }))
        : [comment, ...current]
    );
  };

  return (
    <AppCommentThread
      comments={comments}
      currentUser={CURRENT_USER}
      onAdd={handleAdd}
      onEdit={(id, content) =>
        setComments((current) => updateComments(current, id, (comment) => ({ ...comment, content, isEdited: true })))
      }
      onDelete={(id) => setComments((current) => updateComments(current, id, () => null))}
      className="max-w-2xl"
    />
  );
};

const DocPanelCommentThread = () => {
  const [readOnlyComments] = useState(createComments);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppCommentThread</code> menampilkan diskusi dengan balasan, edit, dan hapus. Di demo ini kamu masuk
            sebagai Rani Kusuma. Ctrl + Enter juga mengirim komentar.
          </>
        }
        code={`import AppCommentThread from "@/components/shared/organisms/AppCommentThread";

<AppCommentThread
  comments={comments}
  currentUser={{ id: user.id, name: user.name }}
  onAdd={(content, parentId) => createComment.mutateAsync({ content, parentId })}
  onEdit={(id, content) => updateComment.mutateAsync({ id, content })}
  onDelete={(id) => deleteComment.mutateAsync(id)}
/>`}
      >
        <InteractiveDemo />
      </DocExample>

      <DocExample
        title="2. Hanya baca dan kosong"
        description={
          <>
            Tanpa callback, form dan tombol aksi tidak ditampilkan.
          </>
        }
        code={`<AppCommentThread comments={comments} />
<AppCommentThread comments={[]} emptyText="Belum ada catatan" title="Catatan" />`}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <AppCommentThread comments={readOnlyComments} />
          <AppCommentThread comments={[]} title="Catatan" emptyText="Belum ada catatan" />
        </div>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Jika callback mengembalikan promise yang gagal, teks yang ditulis tetap ada dan pesan error tampil."
        code={`interface CommentData {
  id: string;
  author: { id: string; name: string; avatar?: string };
  content: string;          // teks biasa, HTML tidak dijalankan
  createdAt: Date | string | number;
  isEdited?: boolean;
  replies?: CommentData[];  // satu tingkat
}`}
      >
        <DocPropsTable caption="AppCommentThread" rows={PROPS} />
      </DocExample>
    </Stack>
  );
};

export default DocPanelCommentThread;
