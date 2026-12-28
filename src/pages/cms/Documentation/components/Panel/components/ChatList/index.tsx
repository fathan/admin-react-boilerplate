import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Pin, Trash2 } from "lucide-react";

import UIChatListItem from "@/components/shared/molecules/UIChatListItem";
import UIFilterChips from "@/components/shared/molecules/UIFilterChips";
import AppChatList, { type ChatListFilter } from "@/components/shared/organisms/AppChatList";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { ChatListDemo } from "./ChatListDemo";
import { LABELS, SAMPLE } from "./demoData";

const LIST_PROPS: DocPropsRow[] = [
  { name: "conversations", type: "ChatConversation[]", note: "Urutannya bebas. Yang disematkan selalu di atas. Wajib." },
  { name: "onSelect", type: "(id, messageId?) => void", note: "messageId terisi jika yang diklik adalah pesan di hasil pencarian. Wajib." },
  { name: "activeId", type: "string", note: "Percakapan yang sedang terbuka." },
  { name: "title, headerActions", type: "string, ReactNode", defaultValue: '"Chat"', note: "Isi bagian atas." },
  { name: "onCreate", type: "() => void", note: "Menampilkan tombol percakapan baru." },
  { name: "filters", type: "ChatListFilter[]", defaultValue: "Semua, Belum dibaca, Grup", note: "Yang pertama aktif saat dibuka. Isi [] untuk menyembunyikannya." },
  { name: "defaultSort", type: '"newest" | "unread" | "name"', defaultValue: '"newest"', note: "Urutan awal. Pengguna bisa menggantinya dari menu." },
  { name: "onMarkRead, onPin, onMute, onArchive", type: "(ids, value) => void | Promise", note: "Satu id dari menu, atau beberapa dari mode pilih. Yang tidak diisi tidak tampil." },
  { name: "onDelete", type: "(ids) => void | Promise", note: "Dipanggil setelah konfirmasi. Jika promise gagal, dialog tetap terbuka." },
  { name: "onSearch", type: "(query) => void", note: "Untuk mencari isi pesan di server. Nama dan pesan terakhir sudah dicari sendiri." },
  { name: "messageResults, isSearching", type: "ChatMessageResult[], boolean", defaultValue: "[], false", note: "Hasil dari onSearch." },
  { name: "onLoadMore, isLoadingMore", type: "() => void, boolean", note: "Isi hanya jika masih ada data. Dipanggil saat digulir sampai bawah." },
  { name: "isLoading, error, onRetry", type: "boolean, unknown, () => void", note: "Error hanya menggantikan daftar yang masih kosong." },
  { name: "isCompact", type: "boolean", defaultValue: "false", note: "Hanya avatar. Pencarian dan saringan tidak berlaku." },
  { name: "emptyText, className", type: "string", note: "Teks saat kosong, dan class termasuk tinggi daftarnya." },
];

const CONVERSATION_ROWS: DocPropsRow[] = [
  { name: "id, name", type: "string", note: "Wajib." },
  { name: "avatar, presence", type: 'string, "online" | "away" | "offline"', note: "Foto dan titik status." },
  { name: "isGroup", type: "boolean", note: "Ikon grup, dan nama pengirim di depan pesan." },
  { name: "lastMessage", type: "ChatPreview", note: "sentAt, text, authorName, isMine, status, attachmentType, isDeleted. Buat dengan toChatPreview." },
  { name: "unreadCount, isMarkedUnread", type: "number, boolean", note: "Jumlah pesan baru, atau titik saat ditandai sendiri." },
  { name: "hasMention", type: "boolean", note: "Tanda @ selama belum dibaca." },
  { name: "isPinned, isMuted, isArchived", type: "boolean", note: "Yang diarsipkan pindah ke halaman arsip." },
  { name: "draft, typingNames", type: "string, string[]", note: "Menggantikan pesan terakhir. Mengetik lebih diutamakan daripada draf." },
  { name: "labels", type: "{ name, color }[]", note: "Label berwarna, ikut dicari." },
];

const PROFILE_ROWS: DocPropsRow[] = [
  { name: "name, onClose", type: "string, () => void", note: "Wajib. Escape juga memanggil onClose." },
  { name: "avatar, presence, subtitle", type: "string, status, ReactNode", note: "Foto, titik status, dan keterangan di bawah nama." },
  { name: "isGroup", type: "boolean", defaultValue: "false", note: 'Menampilkan anggota, dan "Keluar dari grup" sebagai ganti "Hapus chat".' },
  { name: "about, labels", type: "string, { name, color }[]", note: "Bio atau deskripsi grup, dan label berwarna." },
  { name: "actions", type: "{ label, icon, href?, onSelect? }[]", note: "Tombol di bawah nama, mis. telepon." },
  { name: "fields", type: "{ label, value, icon?, href? }[]", note: "Data kontak, masing-masing dengan tombol salin." },
  { name: "messages", type: "ChatMessage[]", note: "Foto, file, dan tautannya dikumpulkan sendiri." },
  { name: "members, currentUserId, onSelectMember", type: "ChatProfileMember[], string, (id) => void", note: "Anggota grup. Bisa diklik jika onSelectMember diisi." },
  { name: "isMuted, onMute, isPinned, onPin", type: "boolean, (value) => void", note: "Yang tidak diisi tidak tampil." },
  { name: "isBlocked, onBlock, onDelete", type: "boolean, (value) => void, () => void", note: "Memblokir dan menghapus meminta konfirmasi dulu." },
  { name: "onBack", type: "() => void", note: "Tombol kembali, mis. dari profil anggota ke info grup." },
];

const LAYOUT_ROWS: DocPropsRow[] = [
  { name: "list, children", type: "ReactNode", note: "Daftar dan percakapannya. Wajib." },
  { name: "detail", type: "ReactNode", note: "Panel di kanan, biasanya AppChatProfile. Isi hanya saat terbuka." },
  { name: "isRoomOpen", type: "boolean", note: "Di tempat sempit, menentukan sisi mana yang tampil. Wajib." },
  { name: "isListCompact", type: "boolean", defaultValue: "false", note: "Samakan dengan isCompact di AppChatList." },
  { name: "className", type: "string", defaultValue: '"h-[38rem]"', note: "Class termasuk tingginya." },
];

const FILTERS: ChatListFilter[] = [
  { value: "all", label: "Semua", match: () => true },
  { value: "client", label: "Klien", match: ({ labels }) => !!labels?.some(({ name }) => name === "Klien"), hasCount: true },
];

const FilterDemo = () => {
  const [value, setValue] = useState("all");
  return (
    <UIFilterChips
      label="Saring percakapan"
      value={value}
      onChange={setValue}
      options={[
        { value: "all", label: "Semua" },
        { value: "unread", label: "Belum dibaca", count: 4 },
        { value: "group", label: "Grup" },
      ]}
    />
  );
};

const noop = () => undefined;

const DocPanelChatList = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Daftar dan percakapan"
      description={
        <>
          <code>UIChatLayout</code> menyandingkan <code>AppChatList</code> dengan <code>AppChatRoom</code>. Kirim pesan,
          cari kata seperti <code>invoice</code>, atau buka menu titik tiga. Klik nama atau foto di atas percakapan untuk
          membuka <code>AppChatProfile</code> di kanan. Di tempat sempit, hanya satu sisi yang tampil.
        </>
      }
      code={`import UIChatLayout from "@/components/shared/molecules/UIChatLayout";
import AppChatList from "@/components/shared/organisms/AppChatList";
import AppChatProfile from "@/components/shared/organisms/AppChatProfile";
import AppChatRoom from "@/components/shared/organisms/AppChatRoom";

<UIChatLayout
  className="h-[42rem]"
  isRoomOpen={!!activeId}
  detail={
    isProfileOpen && (
      <AppChatProfile
        name={contact.name}
        presence={contact.presence}
        about={contact.about}
        actions={[{ label: "Telepon", icon: Phone, href: \`tel:\${contact.phone}\` }]}
        fields={[{ label: "Email", value: contact.email, icon: Mail, href: \`mailto:\${contact.email}\` }]}
        messages={messages}
        isMuted={contact.isMuted}
        onMute={(isMuted) => mute({ ids: [activeId], isMuted })}
        onBlock={(isBlocked) => block({ id: activeId, isBlocked })}
        onDelete={() => remove([activeId])}
        onClose={() => setIsProfileOpen(false)}
      />
    )
  }
  list={
    <AppChatList
      conversations={conversations}
      activeId={activeId}
      onSelect={(id, messageId) => {
        setActiveId(id);
        setFocusMessageId(messageId);
      }}
      onSearch={setQuery}
      messageResults={messageResults}
      isSearching={isSearching}
      onLoadMore={hasNextPage ? fetchNextPage : undefined}
      isLoadingMore={isFetchingNextPage}
      onMarkRead={(ids, isRead) => markRead({ ids, isRead })}
      onPin={(ids, isPinned) => pin({ ids, isPinned })}
      onMute={(ids, isMuted) => mute({ ids, isMuted })}
      onArchive={(ids, isArchived) => archive({ ids, isArchived })}
      onDelete={(ids) => remove(ids)}
    />
  }
>
  {/* key membuat draf dan posisi gulir tidak terbawa ke percakapan lain */}
  <AppChatRoom
    key={activeId}
    className="h-full"
    focusMessageId={focusMessageId}
    onBack={() => setActiveId(undefined)}
    isProfileOpen={isProfileOpen}
    onProfileClick={() => setIsProfileOpen(!isProfileOpen)}
    {...room}
  />
</UIChatLayout>`}
    >
      <ChatListDemo />
    </DocExample>

    <DocExample
      title="2. Satu baris"
      description="Baris kedua menampilkan yang paling penting: sedang mengetik, lalu draf, lalu pesan terakhir."
      code={`import UIChatListItem from "@/components/shared/molecules/UIChatListItem";

<UIChatListItem conversation={{ ...tika, unreadCount: 3, hasMention: true }} onSelect={open} />
<UIChatListItem conversation={{ ...tika, typingNames: ["Tika"] }} onSelect={open} />
<UIChatListItem conversation={{ ...tika, draft: "Besok aku" }} onSelect={open} />
<UIChatListItem conversation={{ ...tika, isMuted: true, unreadCount: 128 }} onSelect={open} />
<UIChatListItem
  conversation={{ ...tika, labels: [{ name: "Klien", color: "#16a34a" }] }}
  menuItems={[{ value: "pin", label: "Sematkan", icon: <Pin />, onSelect: pin }]}
  onSelect={open}
/>`}
    >
      <div className="max-w-sm">
        <UIChatListItem conversation={{ ...SAMPLE, unreadCount: 3, hasMention: true }} onSelect={noop} />
        <UIChatListItem conversation={{ ...SAMPLE, typingNames: ["Tika"] }} onSelect={noop} />
        <UIChatListItem conversation={{ ...SAMPLE, draft: "Besok aku" }} onSelect={noop} />
        <UIChatListItem conversation={{ ...SAMPLE, isMuted: true, unreadCount: 128 }} onSelect={noop} />
        <UIChatListItem
          conversation={{
            ...SAMPLE,
            lastMessage: { sentAt: new Date(), isMine: true, status: "read", attachmentType: "image" },
            labels: [LABELS.client],
          }}
          menuItems={[
            { value: "pin", label: "Sematkan", icon: <Pin className="h-4 w-4" /> },
            { value: "delete", label: "Hapus", icon: <Trash2 className="h-4 w-4" />, color: "fg.error" },
          ]}
          onSelect={noop}
        />
      </div>
    </DocExample>

    <DocExample
      title="3. Saringan sendiri"
      description={
        <>
          Ganti <code>filters</code> sesuai kebutuhan. <code>UIFilterChips</code> juga bisa dipakai terpisah.
        </>
      }
      code={`const filters: ChatListFilter[] = [
  { value: "all", label: "Semua", match: () => true },
  { value: "client", label: "Klien", match: ({ labels }) => !!labels?.some(({ name }) => name === "Klien"), hasCount: true },
];

<AppChatList filters={filters} conversations={conversations} onSelect={open} />`}
    >
      <FilterDemo />
      <AppChatList
        className="h-80 max-w-sm"
        filters={FILTERS}
        conversations={[SAMPLE, { ...SAMPLE, id: "klien", name: "Bayu Nugroho", labels: [LABELS.client] }]}
        onSelect={noop}
      />
    </DocExample>

    <DocExample
      title="4. Memuat, gagal, dan kosong"
      description="Saat pembaruan gagal tetapi data lama masih ada, daftarnya tetap tampil."
      code={`<AppChatList isLoading conversations={[]} onSelect={open} />
<AppChatList error={error} onRetry={refetch} conversations={[]} onSelect={open} />
<AppChatList conversations={[]} onSelect={open} />`}
    >
      <div className="grid gap-4 xl:grid-cols-3">
        <AppChatList className="h-[28rem]" isLoading conversations={[]} onSelect={noop} />
        <AppChatList className="h-[28rem]" error={new Error("Server tidak merespons.")} onRetry={noop} conversations={[]} onSelect={noop} />
        <AppChatList className="h-[28rem]" conversations={[]} onSelect={noop} />
      </div>
    </DocExample>

    <DocPropsTable caption="Props AppChatList" rows={LIST_PROPS} />
    <DocPropsTable caption="Isi ChatConversation" rows={CONVERSATION_ROWS} />
    <DocPropsTable caption="Props AppChatProfile" rows={PROFILE_ROWS} />
    <DocPropsTable caption="Props UIChatLayout" rows={LAYOUT_ROWS} />
  </Stack>
);

export default DocPanelChatList;
