import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Copy, Pencil, Trash2 } from "lucide-react";

import BaseChatDivider from "@/components/shared/atoms/BaseChatDivider";
import UIChatBubble, { type ChatBubbleReaction, type ChatBubbleStatus } from "@/components/shared/molecules/UIChatBubble";
import UIChatInput from "@/components/shared/molecules/UIChatInput";
import AppImageViewer from "@/components/shared/organisms/AppImageViewer";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { ChatRoomDemo } from "./ChatRoomDemo";
import { DIMAS, LONG_TEXT, PHOTOS, TIKA, VOICE_SECONDS, VOICE_URL } from "./demoData";

const PROPS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", note: "Isi pesan. Pada teks biasa, link dikenali otomatis dan baris baru dipertahankan." },
  { name: "direction", type: '"incoming" | "outgoing"', defaultValue: '"incoming"', note: "Pesan masuk di kiri, pesan keluar di kanan." },
  { name: "author", type: "{ name, avatar?, badge? }", note: "Pengirim, hanya tampil di pesan masuk. badge untuk keterangan seperti Admin." },
  { name: "sentAt", type: "Date | string | number", note: "Waktu kirim, tampil sebagai jam. Nilai yang tidak valid diabaikan." },
  { name: "status", type: '"sending" | "sent" | "delivered" | "read" | "failed"', note: "Status pesan keluar." },
  { name: "onRetry", type: "() => void", note: 'Menampilkan tombol "Kirim ulang" saat status failed.' },
  { name: "isGrouped", type: "boolean", defaultValue: "false", note: "Lanjutan pesan dari pengirim yang sama: nama dan avatar disembunyikan." },
  { name: "replyTo", type: "{ name, text, onClick? }", note: "Kutipan pesan yang dibalas. onClick biasanya melompat ke pesan aslinya." },
  { name: "attachments", type: "ChatAttachment[]", defaultValue: "[]", note: "Gambar, video, file, pesan suara, atau pratinjau link." },
  { name: "onOpenImage", type: "(index) => void", note: "Dipanggil saat gambar diklik." },
  { name: "media", type: "ReactNode", note: "Isi lain di atas teks, selebar gelembung." },
  { name: "mentions", type: "string[]", note: "Nama yang ditebalkan saat ditulis dengan @." },
  { name: "highlight", type: "string", note: "Kata yang ditandai, mis. hasil pencarian." },
  { name: "maxLines", type: "number", note: 'Potong teks panjang, dengan tombol "Selengkapnya".' },
  { name: "isEdited", type: "boolean", defaultValue: "false", note: 'Menampilkan keterangan "Diedit".' },
  { name: "isForwarded, isPinned, isStarred", type: "boolean", defaultValue: "false", note: "Tanda diteruskan, disematkan, dan berbintang." },
  { name: "isDeleted", type: "boolean", defaultValue: "false", note: "Isi, lampiran, reaksi, dan aksinya disembunyikan." },
  { name: "isHighlighted", type: "boolean", defaultValue: "false", note: "Garis tepi sementara, mis. setelah melompat ke pesan ini." },
  { name: "isTyping", type: "boolean", defaultValue: "false", note: "Tampilkan titik-titik sebagai ganti isi pesan." },
  { name: "reactions", type: "{ emoji, count, isMine? }[]", defaultValue: "[]", note: "Reaksi di bawah pesan." },
  { name: "onReact", type: "(emoji) => void", note: "Menampilkan tombol tambah reaksi. Tanpa ini, reaksi tidak bisa diklik." },
  { name: "onReply", type: "() => void", note: "Menampilkan tombol balas." },
  { name: "menuItems", type: "UIDropdownMenuItem[]", defaultValue: "[]", note: "Isi menu titik tiga." },
  { name: "readBy", type: "{ name, avatar? }[]", defaultValue: "[]", note: "Avatar kecil orang yang sudah membaca, untuk grup." },
  { name: "actions", type: "ReactNode", note: "Tombol tambahan di samping gelembung. Selalu tampil di layar sentuh." },
];

const ATTACHMENT_ROWS: DocPropsRow[] = [
  { name: '"image"', type: "{ src, alt }", note: "Beberapa gambar digabung. Lebih dari empat menjadi +N." },
  { name: '"video"', type: "{ src, poster? }", note: "Pemutar video bawaan browser." },
  { name: '"file"', type: "{ name, size?, url? }", note: "size dalam byte. Tanpa url, file tidak bisa diunduh." },
  { name: '"audio"', type: "{ src, duration? }", note: "Pesan suara. duration dalam detik." },
  { name: '"link"', type: "{ url, title, description?, image? }", note: "Pratinjau link. Datanya diambil di server." },
];

const INPUT_PROPS: DocPropsRow[] = [
  { name: "onSubmit", type: "(text, files) => void | Promise", note: "Jika promise gagal, isi kolom tetap ada dan pesan error tampil. Wajib." },
  { name: "context, onCancel", type: "{ title, text }, () => void", note: "Keterangan membalas atau mengedit, beserta tombol batal. Escape juga membatalkan." },
  { name: "hasAttachments", type: "boolean", defaultValue: "false", note: "Lampiran lewat tombol, tempel, atau seret." },
  { name: "accept", type: "string", note: 'Jenis file, mis. "image/*,.pdf".' },
  { name: "maxFileSize, maxFiles", type: "number", defaultValue: "10 MB, 10", note: "Batas ukuran dan jumlah file. Tetap periksa lagi di server." },
  { name: "maxLength", type: "number", defaultValue: "4000", note: "Batas panjang teks." },
  { name: "onTyping", type: "() => void", note: "Dipanggil setiap isi berubah. Batasi frekuensinya sebelum dikirim ke server." },
  { name: "defaultValue, label", type: "string", note: "Isi awal, dan nama kolom sekaligus placeholder." },
  { name: "isDisabled, autoFocus", type: "boolean", defaultValue: "false", note: "Matikan kolom, atau langsung fokus saat tampil." },
];

const ROOM_PROPS: DocPropsRow[] = [
  { name: "messages", type: "ChatMessage[]", note: "Pesan dari yang terlama. Pesan tanpa author tampil sebagai kejadian. Wajib." },
  { name: "currentUser", type: "ChatUser", note: "Pengguna yang login. Wajib." },
  { name: "title, subtitle, avatar", type: "string, ReactNode, string", note: "Isi bagian atas. title wajib." },
  { name: "headerActions", type: "ReactNode", note: "Tombol tambahan di kanan atas." },
  { name: "onSend", type: "({ text, files, replyToId }) => void | Promise", note: "Kosongkan untuk mode baca saja." },
  { name: "onEdit, onDelete", type: "(id, text), (id) => void | Promise", note: "onDelete dipanggil setelah konfirmasi. Tanpa keduanya, menunya tidak tampil." },
  { name: "canModify", type: "(message) => boolean", defaultValue: "pengirimnya sendiri", note: "Siapa yang boleh mengedit dan menghapus. Tetap cek izinnya di server." },
  { name: "onReact, onPin, onStar", type: "(id, …) => void", note: "Reaksi, sematan, dan bintang." },
  { name: "onRetry", type: "(id) => void", note: "Kirim ulang pesan yang gagal." },
  { name: "typingUsers, onTyping", type: "ChatUser[], () => void", note: "Orang yang sedang mengetik, dan kabar bahwa pengguna mengetik." },
  { name: "members", type: "ChatUser[]", note: "Nama yang ditebalkan saat disebut dengan @." },
  { name: "firstUnreadId", type: "string", note: 'Letak batas "Pesan baru". Percakapan terbuka di sini.' },
  { name: "focusMessageId", type: "string", note: "Gulir ke pesan ini dan sorot sebentar, mis. dari hasil pencarian." },
  { name: "onBack", type: "() => void", note: "Tombol kembali ke daftar. Di UIChatLayout, hanya tampil di tempat sempit." },
  { name: "onLoadOlder, isLoadingOlder", type: "() => void, boolean", note: "Tombol untuk memuat pesan lama. Posisi gulir tidak bergeser." },
  { name: "isLoading", type: "boolean", defaultValue: "false", note: "Tampilkan skeleton." },
  { name: "inputProps", type: "object", note: "Pengaturan kolom tulis, mis. hasAttachments." },
  { name: "maxLines", type: "number", defaultValue: "12", note: "Potong pesan panjang." },
  { name: "emptyText, className", type: "string", note: "Teks saat kosong, dan class termasuk tinggi ruangnya." },
];

const at = (time: string) => `2026-03-10T${time}:00`;

const STATUSES: { status: ChatBubbleStatus; text: string }[] = [
  { status: "sending", text: "Sedang dikirim" },
  { status: "sent", text: "Sudah sampai di server" },
  { status: "delivered", text: "Sudah diterima" },
  { status: "read", text: "Sudah dibaca" },
];

const RetryDemo = () => {
  const [status, setStatus] = useState<ChatBubbleStatus>("failed");

  return (
    <UIChatBubble direction="outgoing" sentAt={at("10:05")} status={status} onRetry={() => setStatus("sent")}>
      Pesan ini gagal dikirim
    </UIChatBubble>
  );
};

const ReactionDemo = () => {
  const [reactions, setReactions] = useState<ChatBubbleReaction[]>([
    { emoji: "👍", count: 3, isMine: true },
    { emoji: "🎉", count: 1 },
  ]);

  const toggle = (emoji: string) =>
    setReactions((current) =>
      current.some((reaction) => reaction.emoji === emoji)
        ? current
            .map((reaction) =>
              reaction.emoji === emoji
                ? { ...reaction, isMine: !reaction.isMine, count: reaction.count + (reaction.isMine ? -1 : 1) }
                : reaction
            )
            .filter((reaction) => reaction.count > 0)
        : [...current, { emoji, count: 1, isMine: true }]
    );

  return (
    <UIChatBubble author={TIKA} sentAt={at("11:20")} reactions={reactions} onReact={toggle}>
      Kontraknya sudah ditandatangani klien!
    </UIChatBubble>
  );
};

const AttachmentDemo = () => {
  const [imageIndex, setImageIndex] = useState<number | null>(null);

  return (
    <>
      <UIChatBubble
        direction="outgoing"
        sentAt={at("10:30")}
        status="delivered"
        attachments={PHOTOS}
        onOpenImage={setImageIndex}
      >
        Klik gambarnya untuk memperbesar.
      </UIChatBubble>
      <UIChatBubble
        author={TIKA}
        sentAt={at("10:32")}
        attachments={[{ type: "file", name: "kontrak.pdf", size: 1_240_000 }]}
      />
      <UIChatBubble
        author={TIKA}
        isGrouped
        sentAt={at("10:33")}
        attachments={[{ type: "audio", src: VOICE_URL, duration: VOICE_SECONDS }]}
      />
      <UIChatBubble
        direction="outgoing"
        sentAt={at("10:35")}
        attachments={[
          {
            type: "link",
            url: "https://react.dev",
            title: "React",
            description: "Pustaka untuk membuat antarmuka web dan native.",
          },
        ]}
      >
        Dokumentasinya di https://react.dev
      </UIChatBubble>
      <AppImageViewer
        images={PHOTOS}
        index={imageIndex ?? 0}
        onIndexChange={setImageIndex}
        open={imageIndex !== null}
        onOpenChange={(open) => {
          if (!open) setImageIndex(null);
        }}
      />
    </>
  );
};

const ActionDemo = () => {
  const [lastAction, setLastAction] = useState("Belum ada");

  return (
    <>
      <UIChatBubble
        author={TIKA}
        sentAt={at("11:30")}
        onReact={(emoji) => setLastAction(`Reaksi ${emoji}`)}
        onReply={() => setLastAction("Balas")}
        menuItems={[
          { value: "copy", label: "Salin teks", icon: <Copy className="h-4 w-4" />, onSelect: () => setLastAction("Salin teks") },
          { value: "edit", label: "Edit", icon: <Pencil className="h-4 w-4" />, onSelect: () => setLastAction("Edit") },
          { value: "delete", label: "Hapus", icon: <Trash2 className="h-4 w-4" />, color: "fg.error", onSelect: () => setLastAction("Hapus") },
        ]}
      >
        Arahkan kursor ke sini
      </UIChatBubble>
      <p role="status" className="text-sm text-gray-600 dark:text-gray-400">
        Aksi terakhir: {lastAction}
      </p>
    </>
  );
};

const InputDemo = () => {
  const [sent, setSent] = useState("");

  return (
    <div className="max-w-2xl">
      <UIChatInput
        hasAttachments
        accept="image/*,.pdf"
        onSubmit={(text, files) => setSent([text, files.length ? `${files.length} file` : ""].filter(Boolean).join(", "))}
      />
      {sent && <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">Terkirim: {sent}</p>}
    </div>
  );
};

const DocPanelChatBubble = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Pesan masuk dan keluar"
      description={
        <>
          Atur sisinya dengan <code>direction</code>. Nama dan avatar hanya tampil di pesan masuk.
        </>
      }
      code={`import UIChatBubble from "@/components/shared/molecules/UIChatBubble";

<UIChatBubble author={{ name: "Tika Ramadhani" }} sentAt="2026-03-10T09:41:00">
  Laporan bulan ini sudah selesai?
</UIChatBubble>

<UIChatBubble direction="outgoing" sentAt="2026-03-10T09:42:00" status="read">
  Sudah, barusan aku kirim lewat email.
</UIChatBubble>`}
    >
      <UIChatBubble author={TIKA} sentAt={at("09:41")}>
        Laporan bulan ini sudah selesai?
      </UIChatBubble>
      <UIChatBubble direction="outgoing" sentAt={at("09:42")} status="read">
        Sudah, barusan aku kirim lewat email.
      </UIChatBubble>
    </DocExample>

    <DocExample
      title="2. Pesan beruntun"
      description={
        <>
          Beri <code>isGrouped</code> pada pesan lanjutan dari pengirim yang sama, supaya nama dan avatarnya tidak
          berulang.
        </>
      }
      code={`{messages.map((message, index) => (
  <UIChatBubble
    key={message.id}
    author={message.author}
    isGrouped={messages[index - 1]?.author.id === message.author.id}
  >
    {message.text}
  </UIChatBubble>
))}`}
    >
      <div className="flex flex-col gap-1.5">
        <UIChatBubble author={TIKA}>Aku sudah cek berkasnya.</UIChatBubble>
        <UIChatBubble author={TIKA} isGrouped>
          Ada dua hal yang perlu diganti:{"\n"}1. Tanggal di halaman 1{"\n"}2. Nama penanggung jawab
        </UIChatBubble>
        <UIChatBubble author={TIKA} isGrouped sentAt={at("10:02")} isEdited>
          Sisanya sudah aman.
        </UIChatBubble>
      </div>
    </DocExample>

    <DocExample
      title="3. Status pengiriman"
      description={
        <>
          Untuk pesan keluar. Pada status <code>failed</code>, isi <code>onRetry</code> supaya tombol kirim ulang tampil.
        </>
      }
      code={`<UIChatBubble direction="outgoing" status="sending">Sedang dikirim</UIChatBubble>
<UIChatBubble direction="outgoing" status="sent">Sudah sampai di server</UIChatBubble>
<UIChatBubble direction="outgoing" status="delivered">Sudah diterima</UIChatBubble>
<UIChatBubble direction="outgoing" status="read">Sudah dibaca</UIChatBubble>

<UIChatBubble direction="outgoing" status="failed" onRetry={() => resend(message.id)}>
  Pesan ini gagal dikirim
</UIChatBubble>`}
    >
      {STATUSES.map(({ status, text }) => (
        <UIChatBubble key={status} direction="outgoing" sentAt={at("10:04")} status={status}>
          {text}
        </UIChatBubble>
      ))}
      <RetryDemo />
    </DocExample>

    <DocExample
      title="4. Teks: link, sebutan, dan teks panjang"
      description={
        <>
          Link dikenali otomatis. Isi <code>mentions</code> untuk menebalkan nama, <code>highlight</code> untuk menandai
          kata, dan <code>maxLines</code> untuk memotong teks panjang. Pesan berisi emoji saja tampil besar.
        </>
      }
      code={`<UIChatBubble author={author} mentions={["Dimas Pratama"]} highlight="undangan">
  @Dimas Pratama desain undangan ada di https://example.com/desain
</UIChatBubble>

<UIChatBubble author={author} maxLines={3}>
  {longText}
</UIChatBubble>

<UIChatBubble direction="outgoing">🎉🎉</UIChatBubble>`}
    >
      <UIChatBubble author={TIKA} mentions={[DIMAS.name]} highlight="undangan" sentAt={at("10:10")}>
        @Dimas Pratama desain undangan ada di https://example.com/desain
      </UIChatBubble>
      <UIChatBubble author={TIKA} isGrouped maxLines={3} sentAt={at("10:11")}>
        {LONG_TEXT}
      </UIChatBubble>
      <UIChatBubble direction="outgoing" sentAt={at("10:12")} status="read">
        🎉🎉
      </UIChatBubble>
    </DocExample>

    <DocExample
      title="5. Lampiran"
      description={
        <>
          <code>attachments</code> menerima gambar, video, file, pesan suara, dan pratinjau link. Teksnya boleh kosong.
        </>
      }
      code={`<UIChatBubble
  attachments={[
    { type: "image", src: "/panggung.jpg", alt: "Panggung" },
    { type: "image", src: "/parkiran.jpg", alt: "Parkiran" },
  ]}
  onOpenImage={(index) => openViewer(index)}
>
  Ini lokasinya.
</UIChatBubble>

<UIChatBubble attachments={[{ type: "file", name: "kontrak.pdf", size: 1240000, url: "/kontrak.pdf" }]} />
<UIChatBubble attachments={[{ type: "audio", src: "/suara.mp3", duration: 4 }]} />
<UIChatBubble attachments={[{ type: "video", src: "/video.mp4", poster: "/video.jpg" }]} />
<UIChatBubble attachments={[{ type: "link", url: "https://react.dev", title: "React" }]} />`}
    >
      <AttachmentDemo />
    </DocExample>

    <DocExample
      title="6. Balasan, diteruskan, dan dihapus"
      description="Tanda-tanda ini bisa digabung. Pesan yang dihapus tidak lagi menampilkan isi maupun aksinya."
      code={`<UIChatBubble
  direction="outgoing"
  replyTo={{ name: "Tika Ramadhani", text: "Jadi acaranya hari apa?", onClick: () => scrollTo(original.id) }}
>
  Sabtu pagi.
</UIChatBubble>

<UIChatBubble isForwarded>Parkir lewat pintu timur ya.</UIChatBubble>
<UIChatBubble isPinned isStarred>Kode masuknya 4 angka terakhir nomor undangan.</UIChatBubble>
<UIChatBubble isDeleted />`}
    >
      <UIChatBubble
        direction="outgoing"
        sentAt={at("10:40")}
        status="read"
        replyTo={{ name: TIKA.name, text: "Jadi acaranya hari apa?" }}
      >
        Sabtu pagi.
      </UIChatBubble>
      <UIChatBubble author={TIKA} isForwarded sentAt={at("10:41")}>
        Parkir lewat pintu timur ya.
      </UIChatBubble>
      <UIChatBubble author={TIKA} isGrouped isPinned isStarred sentAt={at("10:42")}>
        Kode masuknya 4 angka terakhir nomor undangan.
      </UIChatBubble>
      <UIChatBubble author={DIMAS} isDeleted sentAt={at("10:43")} />
    </DocExample>

    <DocExample
      title="7. Reaksi"
      description={
        <>
          Klik reaksi untuk menambah atau membatalkannya. Tombol di samping gelembung memilih emoji lain. Tanpa <code>onReact</code>, reaksi hanya ditampilkan.
        </>
      }
      code={`<UIChatBubble
  author={{ name: "Tika Ramadhani" }}
  reactions={[
    { emoji: "👍", count: 3, isMine: true },
    { emoji: "🎉", count: 1 },
  ]}
  onReact={(emoji) => toggleReaction(message.id, emoji)}
>
  Kontraknya sudah ditandatangani klien!
</UIChatBubble>`}
    >
      <ReactionDemo />
    </DocExample>

    <DocExample
      title="8. Aksi pesan"
      description={
        <>
          Tombol muncul saat kursor atau fokus keyboard ada di pesan, dan selalu tampil di layar sentuh. Pakai{" "}
          <code>hidden</code> di <code>menuItems</code> untuk aksi yang tidak diizinkan.
        </>
      }
      code={`<UIChatBubble
  author={author}
  onReact={(emoji) => toggleReaction(message.id, emoji)}
  onReply={() => setReplyTo(message)}
  menuItems={[
    { value: "copy", label: "Salin teks", icon: <Copy />, onSelect: copy },
    { value: "delete", label: "Hapus", icon: <Trash2 />, color: "fg.error", onSelect: remove, hidden: !isMine },
  ]}
>
  Arahkan kursor ke sini
</UIChatBubble>`}
    >
      <ActionDemo />
    </DocExample>

    <DocExample
      title="9. Sedang mengetik"
      description="Pembaca layar mengumumkan siapa yang sedang mengetik."
      code={`{isTyping && <UIChatBubble author={{ name: "Tika Ramadhani" }} isTyping />}`}
    >
      <UIChatBubble author={TIKA} isTyping />
    </DocExample>

    <DocExample
      title="10. Grup dan pemisah"
      description={
        <>
          Pakai <code>badge</code> dan <code>readBy</code> di grup. <code>BaseChatDivider</code> memisahkan tanggal,
          pesan baru, dan kejadian.
        </>
      }
      code={`import BaseChatDivider from "@/components/shared/atoms/BaseChatDivider";

<BaseChatDivider>Hari ini</BaseChatDivider>
<BaseChatDivider variant="system">Dimas bergabung</BaseChatDivider>
<BaseChatDivider variant="unread">Pesan baru</BaseChatDivider>

<UIChatBubble author={{ name: "Tika Ramadhani", badge: "Admin" }}>Selamat datang!</UIChatBubble>
<UIChatBubble direction="outgoing" readBy={[{ name: "Tika Ramadhani" }, { name: "Dimas Pratama" }]}>
  Halo Dimas
</UIChatBubble>`}
    >
      <BaseChatDivider>Hari ini</BaseChatDivider>
      <BaseChatDivider variant="system">Dimas bergabung</BaseChatDivider>
      <UIChatBubble author={TIKA} sentAt={at("12:00")}>
        Selamat datang!
      </UIChatBubble>
      <UIChatBubble direction="outgoing" sentAt={at("12:01")} status="read" readBy={[TIKA, DIMAS]}>
        Halo Dimas
      </UIChatBubble>
      <BaseChatDivider variant="unread">Pesan baru</BaseChatDivider>
      <UIChatBubble author={DIMAS} sentAt={at("12:05")}>
        Halo semua, makasih ya
      </UIChatBubble>
    </DocExample>

    <DocExample
      title="11. Kolom tulis"
      description="Enter mengirim, Shift + Enter menambah baris. File bisa dipilih, ditempel, atau diseret ke sini. Di layar sentuh, Enter menambah baris."
      code={`import UIChatInput from "@/components/shared/molecules/UIChatInput";

<UIChatInput
  hasAttachments
  accept="image/*,.pdf"
  maxFileSize={5 * 1024 * 1024}
  onSubmit={(text, files) => sendMessage({ text, files })}
/>`}
    >
      <InputDemo />
    </DocExample>

    <DocExample
      title="12. Ruang percakapan lengkap"
      description={
        <>
          <code>AppChatRoom</code> merangkai semuanya: tanggal, pengelompokan, pencarian, sematan, edit, hapus, dan tombol
          ke pesan terbaru. Kirim pesan untuk melihat balasan simulasi, atau ketik <code>gagal</code> untuk mencoba kirim
          ulang.
        </>
      }
      code={`import AppChatRoom from "@/components/shared/organisms/AppChatRoom";

<AppChatRoom
  className="h-[38rem]"
  title="Panitia Acara"
  subtitle="Tika, Dimas, dan kamu"
  messages={messages}
  currentUser={currentUser}
  members={members}
  typingUsers={typingUsers}
  firstUnreadId={firstUnreadId}
  onLoadOlder={hasNextPage ? fetchNextPage : undefined}
  isLoadingOlder={isFetchingNextPage}
  inputProps={{ hasAttachments: true, accept: "image/*,.pdf" }}
  onSend={({ text, files, replyToId }) => sendMessage({ text, files, replyToId })}
  onEdit={(id, text) => editMessage({ id, text })}
  onDelete={(id) => deleteMessage(id)}
  onReact={(id, emoji) => toggleReaction({ id, emoji })}
  onPin={(id, isPinned) => pinMessage({ id, isPinned })}
  onStar={(id, isStarred) => starMessage({ id, isStarred })}
  onRetry={(id) => retryMessage(id)}
/>`}
    >
      <ChatRoomDemo />
    </DocExample>

    <DocPropsTable caption="Props UIChatBubble" rows={PROPS} />
    <DocPropsTable caption="Jenis ChatAttachment (nilai type)" rows={ATTACHMENT_ROWS} />
    <DocPropsTable caption="Props UIChatInput" rows={INPUT_PROPS} />
    <DocPropsTable caption="Props AppChatRoom" rows={ROOM_PROPS} />
  </Stack>
);

export default DocPanelChatBubble;
